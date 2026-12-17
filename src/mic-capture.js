import { encodeWav24 } from './core.js';

export function normalizeMicrophoneConstraints(sampleRate = 44100) {
  const rate = Number.isFinite(sampleRate) && sampleRate >= 8000 ? Math.round(sampleRate) : 44100;
  return {
    audio: {
      channelCount: { ideal: 2 },
      sampleRate: { ideal: rate },
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
    video: false,
  };
}

export function mergeMicrophoneChunks(leftChunks, rightChunks) {
  const frames = leftChunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const left = new Float32Array(frames);
  const right = new Float32Array(frames);
  let offset = 0;
  for (let index = 0; index < leftChunks.length; index += 1) {
    const chunk = leftChunks[index];
    left.set(chunk, offset);
    const rightChunk = rightChunks[index] || chunk;
    right.set(rightChunk.subarray(0, chunk.length), offset);
    offset += chunk.length;
  }
  return { left, right, frames };
}

export class MicrophoneCapture {
  constructor(context, { onState = () => {}, maxSeconds = 180 } = {}) {
    if (!context || typeof context.createMediaStreamSource !== 'function') throw new TypeError('AudioContext válido é obrigatório.');
    this.context = context;
    this.onState = onState;
    this.maxSeconds = Math.max(1, Math.min(180, Number(maxSeconds) || 180));
    this.stream = null;
    this.source = null;
    this.node = null;
    this.silentGain = null;
    this.leftChunks = [];
    this.rightChunks = [];
    this.frames = 0;
    this.capturing = false;
    this.stopWaiter = null;
    this.stopTimeout = null;
    this.limitNotified = false;
  }

  async start(deviceId = '') {
    if (this.capturing) return;
    if (!globalThis.navigator?.mediaDevices?.getUserMedia) {
      throw new Error('Captura de microfone indisponível. Use HTTPS ou localhost e um navegador compatível.');
    }
    this.leftChunks = [];
    this.rightChunks = [];
    this.frames = 0;
    this.limitNotified = false;
    try {
      const constraints = normalizeMicrophoneConstraints(this.context.sampleRate);
      if (deviceId) constraints.audio.deviceId = { exact: deviceId };
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.source = this.context.createMediaStreamSource(this.stream);
      this.silentGain = this.context.createGain();
      this.silentGain.gain.value = 0;
      if (this.context.audioWorklet && typeof globalThis.AudioWorkletNode !== 'undefined') {
        await this.context.audioWorklet.addModule(new URL('./mic-recorder-worklet.js', import.meta.url));
        this.node = new AudioWorkletNode(this.context, 'insectarium-mic-recorder', {
          numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2,
          channelCountMode: 'explicit', channelInterpretation: 'speakers',
          processorOptions: { maxFrames: Math.floor(this.maxSeconds * this.context.sampleRate) },
        });
        this.node.port.onmessage = event => this.#handleMessage(event.data);
      } else if (this.context.createScriptProcessor) {
        this.node = this.context.createScriptProcessor(4096, 2, 2);
        this.node.onaudioprocess = event => {
          const input = event.inputBuffer;
          const left = new Float32Array(input.getChannelData(0));
          const right = new Float32Array(input.numberOfChannels > 1 ? input.getChannelData(1) : left);
          this.#append(left, right);
          event.outputBuffer.getChannelData(0).fill(0);
          if (event.outputBuffer.numberOfChannels > 1) event.outputBuffer.getChannelData(1).fill(0);
          if (this.frames >= this.maxSeconds * this.context.sampleRate && !this.limitNotified) { this.limitNotified = true; this.onState('limit'); }
        };
      } else {
        throw new Error('Este navegador não oferece AudioWorklet nem ScriptProcessor para captura.');
      }
      this.source.connect(this.node);
      this.node.connect(this.silentGain);
      this.silentGain.connect(this.context.destination);
      this.capturing = true;
      this.node.port?.postMessage({ type: 'start' });
      this.onState('recording');
    } catch (error) {
      this.#releaseGraph();
      if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
        throw new Error('Permissão de microfone negada. Autorize o microfone nas configurações do navegador.');
      }
      if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') {
        throw new Error('Nenhum microfone foi encontrado neste dispositivo.');
      }
      if (error?.name === 'NotReadableError') throw new Error('O microfone está ocupado por outro aplicativo.');
      throw error;
    }
  }

  #append(left, right) {
    if (!left?.length || !this.capturing) return;
    const remaining = Math.max(0, Math.floor(this.maxSeconds * this.context.sampleRate) - this.frames);
    const count = Math.min(left.length, remaining);
    if (!count) return;
    this.leftChunks.push(left.subarray(0, count).slice());
    this.rightChunks.push((right || left).subarray(0, count).slice());
    this.frames += count;
  }

  #handleMessage(message) {
    if (message?.type === 'chunk') {
      this.#append(new Float32Array(message.left), new Float32Array(message.right));
    } else if (message?.type === 'limit') {
      this.onState('limit');
    } else if (message?.type === 'stopped') {
      this.stopWaiter?.();
      this.stopWaiter = null;
    }
  }

  async stop() {
    if (!this.stream && !this.capturing) return null;
    if (this.node?.port) {
      await new Promise(resolve => {
        this.stopWaiter = resolve;
        this.node.port.postMessage({ type: 'stop' });
        this.stopTimeout = globalThis.setTimeout(() => {
          this.stopWaiter?.();
          this.stopWaiter = null;
        }, 1200);
      });
    }
    if (this.stopTimeout !== null) globalThis.clearTimeout(this.stopTimeout);
    this.stopTimeout = null;
    this.capturing = false;
    this.#releaseGraph();
    const { left, right, frames } = mergeMicrophoneChunks(this.leftChunks, this.rightChunks);
    this.leftChunks = [];
    this.rightChunks = [];
    if (frames < Math.floor(this.context.sampleRate * 0.2)) {
      this.onState('empty');
      throw new Error('Tomada muito curta. Grave pelo menos 0,2 segundo.');
    }
    const sampleRate = this.context.sampleRate;
    const audioBuffer = this.context.createBuffer(2, frames, sampleRate);
    audioBuffer.copyToChannel(left, 0);
    audioBuffer.copyToChannel(right, 1);
    const blob = encodeWav24(left, right, sampleRate);
    const result = {
      id: globalThis.crypto?.randomUUID?.() || `mic-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      blob, audioBuffer, duration: frames / sampleRate, sampleRate, channels: 2,
    };
    this.onState('review');
    return result;
  }

  async cancel() {
    this.capturing = false;
    try { this.node?.port?.postMessage({ type: 'stop' }); } catch { /* processor already stopped */ }
    this.#releaseGraph();
    this.leftChunks = [];
    this.rightChunks = [];
    this.frames = 0;
    this.onState('ready');
  }

  #releaseGraph() {
    for (const node of [this.source, this.node, this.silentGain]) {
      try { node?.disconnect(); } catch { /* already disconnected */ }
    }
    if (this.node) {
      this.node.onaudioprocess = null;
      this.node.port?.close?.();
    }
    for (const track of this.stream?.getTracks?.() || []) track.stop();
    this.stream = null;
    this.source = null;
    this.node = null;
    this.silentGain = null;
    this.capturing = false;
  }
}
