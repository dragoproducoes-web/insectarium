import { stepDurationSeconds, nextStepIndex, encodeWav24 } from './core.js';
import { midiNoteToFrequency } from './music-theory.js';
import { DrumAudioEngine } from './drum-audio.js';
import { BioacousticAudioEngine } from './bioacoustic-audio.js';
import { DjeridungGenerator } from './djeridung.js';
import { ContinuousGranularLayer } from './granular-layer.js';
import { createDefaultFxStrip } from './mixer-fx.js';
import { createFxStrip } from './mixer-fx-audio.js';
import { analyzePeak, advancePeakHold } from './peak-meter.js';
import { pianoRollEventsAtStep } from './piano-roll-scheduler.js';
import { createMixerSourceRegistry, resolveMixerAudibility } from './mixer-source-registry.js';

const isAppleMobileAudioHost = () => /iPhone|iPad|iPod/i.test(globalThis.navigator?.userAgent || '') || (globalThis.navigator?.platform === 'MacIntel' && (globalThis.navigator?.maxTouchPoints || 0) > 1);

const nowId = () => (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`);

export class InsectariumAudio {
  constructor({ onStep = () => {}, onState = () => {}, onWarning = () => {}, sampleRate = 44100 } = {}) {
    this.onStep = onStep;
    this.onState = onState;
    this.onWarning = onWarning;
    this.sampleRate = sampleRate;
    this.ctx = null;
    this.initialized = false;
    this.initPromise = null;
    this.masterGain = null;
    this.masterFxInput = null;
    this.masterStrip = null;
    this.drumStrip = null;
    this.trackStrips = new Map();
    this.trackBuses = new Map();
    this.trackRoutes = new Map();
    this.drumPieceStrips = new Map();
    this.drumPieceRoutes = new Map();
    this.groupStrips = new Map();
    this.groupBuses = new Map();
    this.drumBusGate = null;
    this.drumBusVolume = null;
    this.drumBusPanner = null;
    this.djeridungStrip = null;
    this.djeridungBus = null;
    this.djeridungRoute = null;
    this.activeTrackVoices = new Map();
    this.currentTrackVoiceScope = null;
    this.granularLayer = null;
    this.granularLayerTrackId = null;
    this.granularLayerSourceId = null;
    this.outputBus = null;
    this.mediaStreamDestination = null;
    this.mediaOutputElement = null;
    this.useMediaStreamOutput = false;
    this.captureMonitorGain = null;
    this.limiterNode = null;
    this.limiterFallback = null;
    this.limiterBypassGain = null;
    this.limiterWetGain = null;
    this.meterSplitter = null;
    this.meterLeft = null;
    this.meterRight = null;
    this.meterSilenceGain = null;
    this.meterLeftData = null;
    this.meterRightData = null;
    this.peakHoldDbfs = -120;
    this.peakHoldRemaining = 0;
    this.lastMeterTime = null;
    this.captureNode = null;
    this.session = null;
    this.playing = false;
    this.currentStep = -1;
    this.nextStep = 0;
    this.nextStepTime = 0;
    this.scheduler = null;
    this.sourceBuffers = new Map();
    this.noiseBuffer = null;
    this.recording = false;
    this.recordChunksL = [];
    this.recordChunksR = [];
    this.recordedFrames = 0;
    this.maxRecordSeconds = 180;
    this.workletNode = null;
    this.stopResolver = null;
    this.drumEngine = null;
    this.bioacousticEngine = null;
    this.djeridungEngine = null;
    this.drumKit = null;
  }

  primeFromGesture() {
    // Call synchronously from a trusted pointer/click handler. On iOS Safari,
    // AudioContext creation and resume must begin before any awaited work.
    try {
      const pending = this.init();
      // Start the HTMLMediaElement route synchronously during the trusted tap.
      // On iOS this route is more reliable than AudioContext.destination.
      this.activateOutputFromGesture();
      pending.catch(error => this.onWarning(`Não foi possível liberar o áudio: ${error.message}`));
      return pending;
    } catch (error) {
      this.onWarning(`Não foi possível liberar o áudio: ${error.message}`);
      return Promise.reject(error);
    }
  }

  getOutputDestination() {
    return this.mediaStreamDestination || this.ctx?.destination || null;
  }

  activateOutputFromGesture() {
    if (!this.mediaOutputElement) return Promise.resolve();
    try {
      const playback = this.mediaOutputElement.play();
      playback?.catch?.(error => console.warn('iOS media output activation was rejected:', error));
      return playback || Promise.resolve();
    } catch (error) {
      console.warn('iOS media output activation failed:', error);
      return Promise.reject(error);
    }
  }

  async init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state !== 'running') await this.ctx.resume();
      return this.ctx;
    }
    if (!this.initPromise) {
      this.initPromise = this.#initialize().then(context => {
        this.initialized = true;
        return context;
      }).catch(error => {
        this.initPromise = null;
        throw error;
      });
    }
    return this.initPromise;
  }

  async #initialize() {
    // Preserve injected/mock contexts used by offline tests and integrations.
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      this.initialized = true;
      return this.ctx;
    }
    const AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Este navegador não oferece Web Audio. Atualize o Safari do iPhone.');
    this.ctx = new AudioContextClass({ sampleRate: this.sampleRate, latencyHint: 'interactive' });
    this.useMediaStreamOutput = isAppleMobileAudioHost() && typeof this.ctx.createMediaStreamDestination === 'function' && typeof document !== 'undefined';
    if (this.useMediaStreamOutput) {
      // Safari/iOS can report a running AudioContext and active analyser signal
      // while rendering no audible samples to destination. Route the master bus
      // through a real-time MediaStream played by HTMLAudioElement instead.
      this.mediaStreamDestination = this.ctx.createMediaStreamDestination();
      this.mediaOutputElement = document.createElement('audio');
      this.mediaOutputElement.autoplay = true;
      this.mediaOutputElement.playsInline = true;
      this.mediaOutputElement.setAttribute('aria-hidden', 'true');
      this.mediaOutputElement.className = 'visually-hidden';
      this.mediaOutputElement.srcObject = this.mediaStreamDestination.stream;
      document.body?.append(this.mediaOutputElement);
      // Called while primeFromGesture is still on the original user tap.
      this.activateOutputFromGesture();
    }
    // Safari on iOS requires resume() to be requested directly inside the user's
    // Play gesture. Do this before any AudioWorklet await can outlive activation.
    await this.ctx.resume();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.session?.master ?? 0.8;
    this.outputBus = this.ctx.createGain();
    // Keep the audible master path independent from recorder pass-through.
    // Some iOS Safari builds can run AudioWorklet recording while its output
    // remains silent; capture stays connected through a zero-gain monitor.
    this.outputBus.connect(this.mediaStreamDestination || this.ctx.destination);
    this.captureMonitorGain = this.ctx.createGain();
    this.captureMonitorGain.gain.value = 0;
    this.captureMonitorGain.connect(this.ctx.destination);
    this.limiterBypassGain = this.ctx.createGain();
    this.limiterWetGain = this.ctx.createGain();
    this.limiterBypassGain.gain.value = 1;
    this.limiterWetGain.gain.value = 0;
    this.masterGain.connect(this.limiterBypassGain);
    this.limiterBypassGain.connect(this.outputBus);
    this.limiterWetGain.connect(this.outputBus);
    this.limiterFallback = this.ctx.createDynamicsCompressor();
    this.limiterFallback.threshold.value = -1;
    this.limiterFallback.ratio.value = 20;
    this.limiterFallback.knee.value = 0;
    this.limiterFallback.attack.value = 0.003;
    this.limiterFallback.release.value = 0.08;
    this.limiterNode = this.limiterFallback;
    if (this.ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      try {
        await this.ctx.audioWorklet.addModule(new URL('./limiter-worklet.js', import.meta.url));
        const workletLimiter = new AudioWorkletNode(this.ctx, 'insectarium-lookahead-limiter', {
          numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2,
          channelCountMode: 'explicit', channelInterpretation: 'speakers',
          processorOptions: this.session?.masterFx?.limiter || {},
        });
        this.limiterFallback.disconnect();
        this.limiterNode = workletLimiter;
        this.limiterMode = 'worklet';
      } catch (error) {
        console.warn('Look-ahead limiter worklet unavailable; using DynamicsCompressor safety fallback:', error);
        this.limiterMode = 'compressor-fallback';
      }
    } else this.limiterMode = 'compressor-fallback';
    this.masterGain.connect(this.limiterNode);
    this.limiterNode.connect(this.limiterWetGain);
    this.masterStrip = createFxStrip(this.ctx, this.session?.masterFx || createDefaultFxStrip(), this.masterGain, { bpm: this.session?.bpm || 120 });
    this.masterFxInput = this.masterStrip.input;
    this.drumBusGate = this.ctx.createGain();
    this.drumBusGate.gain.value = 1;
    this.drumBusVolume = this.ctx.createGain();
    this.drumBusPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    this.drumBusGate.connect(this.drumBusVolume);
    if (this.drumBusPanner) { this.drumBusVolume.connect(this.drumBusPanner); this.drumBusPanner.connect(this.masterFxInput); }
    else this.drumBusVolume.connect(this.masterFxInput);
    this.drumStrip = createFxStrip(this.ctx, this.session?.drumFx || createDefaultFxStrip(), this.drumBusGate, { bpm: this.session?.bpm || 120 });
    this.drumEngine = new DrumAudioEngine({ context: this.ctx, masterGain: this.drumStrip.input });
    this.bioacousticEngine = new BioacousticAudioEngine({ context: this.ctx, destination: this.masterFxInput });
    // DJERIDUNG is routed through its own channel strip below; it never bypasses the mixer.
    this.djeridungEngine = null;
    // Sessions are often restored before the first user gesture. Build track FX buses now.
    this.#syncFxStrips();
    this.#createPeakMeter();
    // A silent keep-alive oscillator keeps ScriptProcessor fallback callbacks
    // flowing even when the pattern is momentarily silent or all steps are off.
    this.keepAliveOscillator = this.ctx.createOscillator();
    this.keepAliveGain = this.ctx.createGain();
    this.keepAliveGain.gain.value = 0;
    this.keepAliveOscillator.connect(this.keepAliveGain);
    this.keepAliveGain.connect(this.masterGain);
    this.keepAliveOscillator.start();
    let workletReady = false;
    if (this.ctx.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
      try {
        await this.ctx.audioWorklet.addModule(new URL('./recorder-worklet.js', import.meta.url));
        this.workletNode = new AudioWorkletNode(this.ctx, 'insectarium-pcm-recorder', {
          numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2,
          channelCountMode: 'explicit', channelInterpretation: 'speakers',
        });
        this.workletNode.port.onmessage = event => {
          const message = event.data;
          if (message?.type === 'chunk') {
            const left = new Float32Array(message.left);
            const right = new Float32Array(message.right);
            this.recordChunksL.push(left); this.recordChunksR.push(right);
            this.recordedFrames += left.length;
            if (this.recording && this.recordedFrames >= this.maxRecordSeconds * this.ctx.sampleRate) {
              this.recording = false;
              this.workletNode.port.postMessage({ type: 'stop' });
              this.onWarning('Limite de 3 minutos atingido. A tomada será finalizada e salva.');
            }
          } else if (message?.type === 'stopped') {
            this.stopResolver?.(); this.stopResolver = null;
          }
        };
        this.outputBus.connect(this.workletNode);
        this.workletNode.connect(this.captureMonitorGain);
        workletReady = true;
      } catch (error) {
        console.warn('AudioWorklet unavailable; using ScriptProcessor fallback:', error);
        this.workletNode = null;
      }
    }
    if (!workletReady) {
      this.captureNode = this.ctx.createScriptProcessor ? this.ctx.createScriptProcessor(2048, 2, 2) : null;
      if (this.captureNode) this.captureNode.onaudioprocess = event => {
        const input = event.inputBuffer;
        const left = input.getChannelData(0);
        const right = input.numberOfChannels > 1 ? input.getChannelData(1) : left;
        event.outputBuffer.getChannelData(0).set(left);
        event.outputBuffer.getChannelData(1).set(right);
        if (!this.recording) return;
        if (this.recordedFrames >= this.maxRecordSeconds * this.ctx.sampleRate) {
          this.recording = false;
          this.onWarning('Limite de 3 minutos atingido. A tomada será finalizada e salva.');
          return;
        }
        this.recordChunksL.push(new Float32Array(left));
        this.recordChunksR.push(new Float32Array(right));
        this.recordedFrames += left.length;
      };
      if (this.captureNode) {
        this.outputBus.connect(this.captureNode);
        this.captureNode.connect(this.captureMonitorGain);
      } else this.outputBus.connect(this.ctx.destination);
    }
    await this.ctx.resume();
    this.onState('ÁUDIO PRONTO');
    return this.ctx;
  }

  setSession(session) {
    const previousKit = this.drumKit;
    this.session = session;
    this.drumKit = session?.drumKit || null;
    if (Array.isArray(this.drumKit?.slots)) {
      for (const slot of this.drumKit.slots) {
        const previous = previousKit?.slots?.find(item => item.id === slot.id);
        if (previous && (previous.level !== slot.level || previous.pan !== slot.pan)) {
          this.drumEngine?.updateSlotMix(slot.id, slot.level, slot.pan);
        }
        if (previous && JSON.stringify(previous.parameters) !== JSON.stringify(slot.parameters)) {
          this.drumEngine?.updateSlotParameters(slot.id, slot.voice, slot.parameters);
        }
      }
    }
    if (this.playing && Number.isFinite(session?.stepsPerLoop || session?.stepsPerBar)) {
      const loopLength = session.stepsPerLoop || session.stepsPerBar;
      this.nextStep = ((this.nextStep % loopLength) + loopLength) % loopLength;
    }
    this.#syncFxStrips();
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(session.master, this.ctx.currentTime, 0.015);
  }

  #ensureMixerRoute(routeMap, key) {
    let route = routeMap.get(key);
    if (route) return route;
    const input = this.ctx.createGain();
    const mainGain = this.ctx.createGain();
    input.connect(mainGain);
    route = { input, mainGain, mainTarget: null, sends: new Map(), nodes: [input, mainGain] };
    routeMap.set(key, route);
    return route;
  }

  #disposeMixerRoute(route) {
    if (!route) return;
    for (const node of route.nodes || []) {
      try { node.disconnect(); } catch { /* already disconnected */ }
    }
    route.sends?.clear();
  }

  #syncMixerRoute(route, descriptor, defaultDestination) {
    const subgroup = descriptor.outputGroupId ? this.groupBuses.get(descriptor.outputGroupId) : null;
    const busDestination = descriptor.outputBus === 'drum' ? this.drumStrip?.input : this.masterFxInput;
    const mainDestination = subgroup?.input || busDestination || defaultDestination;
    if (mainDestination && route.mainTarget !== mainDestination) {
      try { route.mainGain.disconnect(); } catch { /* no previous destination */ }
      route.mainGain.connect(mainDestination);
      route.mainTarget = mainDestination;
    }

    const requested = new Map((descriptor.sends || []).map(send => [send.groupId, send]));
    for (const [groupId, gain] of route.sends) {
      if (requested.has(groupId)) continue;
      try { gain.disconnect(); } catch { /* already disconnected */ }
      route.sends.delete(groupId);
    }
    for (const [groupId] of requested) {
      const group = this.groupBuses.get(groupId);
      if (!group) continue;
      if (!route.sends.has(groupId)) {
        const sendGain = this.ctx.createGain();
        route.input.connect(sendGain);
        sendGain.connect(group.input);
        route.sends.set(groupId, sendGain);
        route.nodes.push(sendGain);
      }
    }
  }

  #ensureGroupBus(group) {
    const id = String(group.id);
    let bus = this.groupBuses.get(id);
    if (!bus) {
      const input = this.ctx.createGain();
      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      const outputGate = this.ctx.createGain();
      const strip = createFxStrip(this.ctx, group.fx || createDefaultFxStrip(), outputGate, { bpm: this.session?.bpm || 120 });
      if (panner) { input.connect(panner); panner.connect(strip.input); }
      else input.connect(strip.input);
      outputGate.connect(this.masterFxInput);
      bus = { input, gain: input, panner, outputGate, strip, nodes: [input, ...(panner ? [panner] : []), outputGate] };
      this.groupBuses.set(id, bus);
      this.groupStrips.set(id, strip);
    } else {
      bus.strip.update(group.fx || createDefaultFxStrip(), this.session?.bpm || 120);
    }
    const time = this.ctx.currentTime || 0;
    const volume = Math.max(0, Math.min(1, Number(group.volume ?? 1)));
    bus.gain.gain.setTargetAtTime?.(volume, time, 0.015);
    if (!bus.gain.gain.setTargetAtTime) bus.gain.gain.value = volume;
    if (bus.panner?.pan) {
      const pan = Math.max(-1, Math.min(1, Number(group.pan) || 0));
      bus.panner.pan.setTargetAtTime?.(pan, time, 0.015);
      if (!bus.panner.pan.setTargetAtTime) bus.panner.pan.value = pan;
    }
    return bus;
  }

  #syncMixerAudibility(registry) {
    if (!this.ctx) return;
    const state = resolveMixerAudibility(registry, this.session || {});
    const time = this.ctx.currentTime || 0;
    const setGain = (param, value) => {
      if (!param) return;
      if (typeof param.setTargetAtTime === 'function') param.setTargetAtTime(value, time, 0.015);
      else if (typeof param.setValueAtTime === 'function') param.setValueAtTime(value, time);
      else param.value = value;
    };
    for (const source of registry.filter(item => item.kind === 'source')) {
      const route = source.sourceKind === 'drum-piece' ? this.drumPieceRoutes.get(source.id)
        : source.sourceKind === 'djeridung' ? this.djeridungRoute
          : this.trackRoutes.get(source.id);
      if (!route) continue;
      setGain(route.mainGain.gain, state.get(`route:${source.key}:main`) === true ? 1 : 0);
      for (const send of source.sends || []) {
        const sendGain = route.sends.get(send.groupId);
        setGain(sendGain?.gain, state.get(`route:${source.key}:send:${send.groupId}`) === true ? send.level : 0);
      }
    }
    for (const [id, bus] of this.groupBuses) {
      setGain(bus.outputGate.gain, state.get(`group:${id}`) === true ? 1 : 0);
    }
    setGain(this.drumBusGate?.gain, state.get('drum') === true ? 1 : 0);
  }

  #syncFxStrips() {
    if (!this.ctx || !this.masterFxInput) return;
    const tracks = Array.isArray(this.session?.tracks) ? this.session.tracks : [];
    const slots = Array.isArray(this.session?.drumKit?.slots) ? this.session.drumKit.slots : [];
    const registry = createMixerSourceRegistry(this.session || {});
    const descriptors = new Map(registry.map(item => [item.key, item]));
    const liveTrackIds = new Set(tracks.map(track => String(track.id)));
    const liveSlotIds = new Set(slots.map(slot => String(slot.id)));
    const liveGroupIds = new Set((this.session?.subgroups || []).map(group => String(group.id)));

    for (const [id, strip] of this.trackStrips) {
      if (liveTrackIds.has(id)) continue;
      strip.dispose();
      this.trackStrips.delete(id);
      this.#disposeMixerRoute(this.trackRoutes.get(id));
      this.trackRoutes.delete(id);
      const bus = this.trackBuses.get(id);
      for (const node of bus?.nodes || []) { try { node.disconnect(); } catch { /* already disconnected */ } }
      this.trackBuses.delete(id);
      this.activeTrackVoices.delete(id);
    }
    for (const [id, strip] of this.drumPieceStrips) {
      if (liveSlotIds.has(id)) continue;
      strip.dispose();
      this.drumPieceStrips.delete(id);
      this.#disposeMixerRoute(this.drumPieceRoutes.get(id));
      this.drumPieceRoutes.delete(id);
    }
    for (const [id, bus] of this.groupBuses) {
      if (liveGroupIds.has(id)) continue;
      bus.strip.dispose();
      for (const node of bus.nodes || []) { try { node.disconnect(); } catch { /* already disconnected */ } }
      this.groupBuses.delete(id);
      this.groupStrips.delete(id);
    }

    for (const group of this.session?.subgroups || []) this.#ensureGroupBus(group);
    if (this.drumBusGate && !this.drumBusVolume) {
      this.drumBusVolume = this.ctx.createGain();
      this.drumBusPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      try { this.drumBusGate.disconnect(); } catch { /* no previous route */ }
      this.drumBusGate.connect(this.drumBusVolume);
      if (this.drumBusPanner) { this.drumBusVolume.connect(this.drumBusPanner); this.drumBusPanner.connect(this.masterFxInput); }
      else this.drumBusVolume.connect(this.masterFxInput);
    }
    const drumState = this.session?.drumBusState || {};
    const busTime = this.ctx.currentTime || 0;
    const busVolume = Math.max(0, Math.min(1, Number(drumState.volume ?? 1)));
    this.drumBusVolume?.gain.setTargetAtTime?.(busVolume, busTime, 0.015);
    if (this.drumBusVolume?.gain && !this.drumBusVolume.gain.setTargetAtTime) this.drumBusVolume.gain.value = busVolume;
    const busPan = Math.max(-1, Math.min(1, Number(drumState.pan ?? 0)));
    this.drumBusPanner?.pan.setTargetAtTime?.(busPan, busTime, 0.015);
    if (this.drumBusPanner?.pan && !this.drumBusPanner.pan.setTargetAtTime) this.drumBusPanner.pan.value = busPan;

    for (const track of tracks) {
      const id = String(track.id);
      const descriptor = descriptors.get(`track:${id}`);
      const route = this.#ensureMixerRoute(this.trackRoutes, id);
      this.#syncMixerRoute(route, descriptor || { outputGroupId: null, sends: [] }, this.masterFxInput);
      let strip = this.trackStrips.get(id);
      if (strip) strip.update(track.fx || createDefaultFxStrip(), this.session?.bpm || 120);
      else {
        strip = createFxStrip(this.ctx, track.fx || createDefaultFxStrip(), route.input, { bpm: this.session?.bpm || 120 });
        this.trackStrips.set(id, strip);
      }
      let bus = this.trackBuses.get(id);
      if (!bus) {
        const gain = this.ctx.createGain();
        const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
        if (panner) { gain.connect(panner); panner.connect(strip.input); }
        else gain.connect(strip.input);
        bus = { gain, panner, input: gain, nodes: panner ? [gain, panner] : [gain] };
        this.trackBuses.set(id, bus);
      }
      const time = this.ctx.currentTime || 0;
      const level = Math.max(0, Math.min(1, Number(track.volume) * Number(track.params?.velocity)));
      bus.gain.gain.setTargetAtTime?.(level, time, 0.015);
      if (!bus.gain.gain.setTargetAtTime) bus.gain.gain.value = level;
      if (bus.panner?.pan) {
        const pan = Math.max(-1, Math.min(1, Number(track.params?.pan) || 0));
        bus.panner.pan.setTargetAtTime?.(pan, time, 0.015);
        if (!bus.panner.pan.setTargetAtTime) bus.panner.pan.value = pan;
      }
      this.#updateActiveTrackVoices(track);
      if (track.source?.type === 'bioacoustic') {
        this.bioacousticEngine?.updateVoiceParameters(id, track.source.parameters || {});
        this.bioacousticEngine?.updateVoicePitch(id, track.stepPitches || []);
      }
      if (track.source?.type === 'drum') {
        this.drumEngine?.updateSlotParameters(id, track.source.voice, track.source.parameters || {});
        this.drumEngine?.updateTrackPitch(id, track.stepPitches || []);
      }
    }

    for (const slot of slots) {
      const id = String(slot.id);
      const descriptor = descriptors.get(`drum-piece:${id}`);
      const route = this.#ensureMixerRoute(this.drumPieceRoutes, id);
      this.#syncMixerRoute(route, descriptor || { outputGroupId: null, sends: [] }, this.drumStrip?.input || this.masterFxInput);
      let strip = this.drumPieceStrips.get(id);
      if (strip) strip.update(slot.fx || createDefaultFxStrip(), this.session?.bpm || 120);
      else {
        strip = createFxStrip(this.ctx, slot.fx || createDefaultFxStrip(), route.input, { bpm: this.session?.bpm || 120 });
        this.drumPieceStrips.set(id, strip);
      }
    }

    const djeridungConfig = this.session?.djeridungMixer || {};
    const djeridungDescriptor = descriptors.get('djeridung');
    if (!this.djeridungRoute) this.djeridungRoute = this.#ensureMixerRoute(new Map(), 'djeridung');
    this.#syncMixerRoute(this.djeridungRoute, djeridungDescriptor || { outputBus: 'master', outputGroupId: null, sends: [] }, this.masterFxInput);
    if (!this.djeridungStrip) {
      this.djeridungBus = this.ctx.createGain();
      this.djeridungBus.gain.value = Number(djeridungConfig.volume ?? 1);
      const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
      this.djeridungBus.panner = panner;
      this.djeridungStrip = createFxStrip(this.ctx, djeridungConfig.fx || createDefaultFxStrip(), this.djeridungRoute.input, { bpm: this.session?.bpm || 120 });
      if (panner) {
        this.djeridungBus.connect(panner);
        panner.pan.value = Number(djeridungConfig.pan ?? 0);
        panner.connect(this.djeridungStrip.input);
      } else this.djeridungBus.connect(this.djeridungStrip.input);
      this.djeridungEngine = new DjeridungGenerator({ context: this.ctx, destination: this.djeridungBus });
    } else {
      this.djeridungStrip.update(djeridungConfig.fx || createDefaultFxStrip(), this.session?.bpm || 120);
      this.djeridungBus.gain.setTargetAtTime?.(Math.max(0, Math.min(1, Number(djeridungConfig.volume ?? 1))), busTime, 0.015);
      this.djeridungBus.panner?.pan.setTargetAtTime?.(Math.max(-1, Math.min(1, Number(djeridungConfig.pan ?? 0))), busTime, 0.015);
    }
    for (const group of this.session?.subgroups || []) this.groupBuses.get(String(group.id))?.strip.update(group.fx || createDefaultFxStrip(), this.session?.bpm || 120);
    this.drumStrip?.update(this.session?.drumFx || createDefaultFxStrip(), this.session?.bpm || 120);
    this.masterStrip?.update(this.session?.masterFx || createDefaultFxStrip(), this.session?.bpm || 120);
    this.#syncMixerAudibility(registry);

    if (this.granularLayer?.isRunning) {
      const activeTrack = tracks.find(track => String(track.id) === this.granularLayerTrackId);
      if (!activeTrack || activeTrack.muted || String(activeTrack.sourceId || '') !== this.granularLayerSourceId) this.stopGranularLayer();
      else this.updateGranularLayer(activeTrack);
    }
    this.#updateLimiter();
  }

  #granularLayerSettings(track) {
    const params = track?.params || {};
    return {
      density: params.grainDensity, grainMs: params.grainMs,
      pitchJitter: params.pitchJitter, positionSpread: params.positionSpread,
      randomness: params.grainRandomness, level: params.grainLayerLevel,
      harmonicDrive: params.grainHarmonics, toneHz: params.filterCutoff,
      pan: 0,
    };
  }

  startGranularLayer(track) {
    if (!this.ctx) throw new Error('Inicialize o áudio antes de iniciar a camada granular.');
    if (!track?.id || track.muted) throw new Error('A pista selecionada está muda ou indisponível.');
    const buffer = this.sourceBuffers.get(String(track.sourceId || ''));
    if (!buffer) throw new Error('Carregue uma gravação ou sample na pista GRANULAR antes de iniciar a camada contínua.');
    const bus = this.trackBuses.get(String(track.id));
    if (!bus) throw new Error('O canal da pista ainda não está pronto. Toque em PLAY ou tente novamente.');
    this.stopGranularLayer();
    this.granularLayer = new ContinuousGranularLayer();
    this.granularLayerTrackId = String(track.id);
    this.granularLayerSourceId = String(track.sourceId);
    this.granularLayer.start({
      context: this.ctx, buffer, destination: bus.input,
      settings: this.#granularLayerSettings(track),
    });
    this.onState('CONTINUOUS GRANULAR LAYER · PLAYING');
    return true;
  }

  updateGranularLayer(track) {
    if (!this.granularLayer?.isRunning || String(track?.id) !== this.granularLayerTrackId) return false;
    return this.granularLayer.update(this.#granularLayerSettings(track));
  }

  stopGranularLayer() {
    if (!this.granularLayer) return false;
    const wasRunning = this.granularLayer.stop(0);
    this.granularLayer.destroy();
    this.granularLayer = null;
    this.granularLayerTrackId = null;
    this.granularLayerSourceId = null;
    if (wasRunning) this.onState(this.playing ? 'SEQUENCER PLAYING' : 'ENGINE READY');
    return wasRunning;
  }

  #registerVoiceSource(source, scope) {
    if (!source || !scope) return;
    scope.pendingSources += 1;
    const previous = source.onended;
    source.onended = event => {
      try { previous?.call(source, event); } finally {
        scope.pendingSources = Math.max(0, scope.pendingSources - 1);
        if (scope.finished && scope.pendingSources === 0) this.#removeTrackVoiceScope(scope);
      }
    };
  }

  #removeTrackVoiceScope(scope) {
    const voices = this.activeTrackVoices.get(scope.trackId);
    voices?.delete(scope);
    if (voices?.size === 0) this.activeTrackVoices.delete(scope.trackId);
    scope.active = false;
  }

  #finishTrackVoiceScope(scope) {
    scope.finished = true;
    if (this.currentTrackVoiceScope === scope) this.currentTrackVoiceScope = null;
    if (scope.pendingSources === 0) this.#removeTrackVoiceScope(scope);
  }

  #updateActiveTrackVoices(track) {
    const voices = this.activeTrackVoices.get(String(track.id));
    if (!voices?.size || !this.ctx) return;
    const params = track.params || {};
    const time = this.ctx.currentTime || 0;
    for (const scope of voices) {
      if (!scope.active) continue;
      const stepMidi = Number.isInteger(scope.stepIndex) ? track.stepPitches?.[scope.stepIndex] : null;
      const requested = Number.isFinite(stepMidi) ? midiNoteToFrequency(stepMidi) : Number(params.frequency) * scope.pitchRatio;
      const base = Math.max(25, Math.min(requested, this.ctx.sampleRate * 0.42));
      scope.baseFrequency = base;
      scope.pitchRatio = base / Math.max(1, Number(params.frequency));
      for (const item of scope.oscillators) {
        const value = Math.max(1, Math.min(base * item.multiplier, this.ctx.sampleRate * 0.45));
        item.node.frequency.setTargetAtTime?.(value, time, 0.015);
        if (!item.node.frequency.setTargetAtTime) item.node.frequency.setValueAtTime?.(value, time);
      }
      for (const item of scope.playbackRates) {
        const value = Math.max(0.01, Math.min(8, item.original * (base / Math.max(1, scope.baseFrequency))));
        item.node.playbackRate.setTargetAtTime?.(value, time, 0.015);
        if (!item.node.playbackRate.setTargetAtTime) item.node.playbackRate.setValueAtTime?.(value, time);
      }
      for (const update of scope.filterUpdates) update(params, base, time);
      for (const update of scope.parameterUpdates) update(params, base, time);
    }
  }

  #updateLimiter() {
    if (!this.ctx || !this.limiterBypassGain || !this.limiterWetGain) return;
    const config = this.session?.masterFx?.limiter || createDefaultFxStrip().limiter;
    const active = config.enabled === true;
    this.limiterBypassGain.gain.setTargetAtTime(active ? 0 : 1, this.ctx.currentTime, 0.015);
    this.limiterWetGain.gain.setTargetAtTime(active ? 1 : 0, this.ctx.currentTime, 0.015);
    if (this.limiterMode === 'worklet') this.limiterNode?.port?.postMessage({ type: 'configure', config });
    else if (this.limiterFallback) {
      this.limiterFallback.threshold.setTargetAtTime(config.ceilingDb, this.ctx.currentTime, 0.015);
      this.limiterFallback.ratio.setTargetAtTime(20, this.ctx.currentTime, 0.015);
      this.limiterFallback.knee.setTargetAtTime(0, this.ctx.currentTime, 0.015);
      this.limiterFallback.attack.setTargetAtTime(0.003, this.ctx.currentTime, 0.015);
      this.limiterFallback.release.setTargetAtTime(config.releaseMs / 1000, this.ctx.currentTime, 0.015);
    }
  }

  #createPeakMeter() {
    if (!this.ctx.createChannelSplitter || !this.ctx.createAnalyser) return;
    this.meterSplitter = this.ctx.createChannelSplitter(2);
    this.meterLeft = this.ctx.createAnalyser(); this.meterRight = this.ctx.createAnalyser();
    this.meterLeft.fftSize = 2048; this.meterRight.fftSize = 2048;
    this.meterLeftData = new Float32Array(this.meterLeft.fftSize);
    this.meterRightData = new Float32Array(this.meterRight.fftSize);
    this.meterSilenceGain = this.ctx.createGain(); this.meterSilenceGain.gain.value = 0;
    this.outputBus.connect(this.meterSplitter);
    this.meterSplitter.connect(this.meterLeft, 0); this.meterSplitter.connect(this.meterRight, 1);
    this.meterLeft.connect(this.meterSilenceGain); this.meterRight.connect(this.meterSilenceGain);
    this.meterSilenceGain.connect(this.ctx.destination);
  }

  getMeterSnapshot() {
    if (!this.meterLeft || !this.meterRight || !this.meterLeftData || !this.meterRightData) return null;
    this.meterLeft.getFloatTimeDomainData(this.meterLeftData);
    this.meterRight.getFloatTimeDomainData(this.meterRightData);
    const left = analyzePeak([this.meterLeftData]);
    const right = analyzePeak([this.meterRightData]);
    const result = analyzePeak([this.meterLeftData, this.meterRightData]);
    const now = this.ctx?.currentTime ?? 0;
    const elapsed = this.lastMeterTime === null ? 0 : Math.max(0, now - this.lastMeterTime);
    const hold = advancePeakHold(result.peakDbfs, this.peakHoldDbfs, elapsed, this.peakHoldRemaining, 12, 0.75);
    this.peakHoldDbfs = hold.value; this.peakHoldRemaining = hold.remaining;
    this.lastMeterTime = now;
    return { ...result, leftPeakDbfs: left.peakDbfs, rightPeakDbfs: right.peakDbfs, leftRmsDbfs: left.rmsDbfs, rightRmsDbfs: right.rmsDbfs, peakHoldDbfs: this.peakHoldDbfs, mode: 'sample-peak' };
  }

  resetPeakHold() { this.peakHoldDbfs = -120; this.peakHoldRemaining = 0; this.lastMeterTime = this.ctx?.currentTime ?? null; }

  updateFxStrip(channelId, config) {
    if (channelId === 'master') { this.masterStrip?.update(config, this.session?.bpm || 120); this.#updateLimiter(); return; }
    if (channelId === 'drum') { this.drumStrip?.update(config, this.session?.bpm || 120); return; }
    if (channelId === 'djeridung') { this.djeridungStrip?.update(config, this.session?.bpm || 120); return; }
    const value = String(channelId || '');
    if (value.startsWith('drum-piece:')) { this.drumPieceStrips.get(value.slice(11))?.update(config, this.session?.bpm || 120); return; }
    if (value.startsWith('group:')) { this.groupStrips.get(value.slice(6))?.update(config, this.session?.bpm || 120); return; }
    const id = value.replace(/^track:/, '');
    this.trackStrips.get(id)?.update(config, this.session?.bpm || 120);
  }

  getFxReduction(channelId) {
    if (channelId === 'master') return this.masterStrip?.getReduction() ?? 0;
    if (channelId === 'drum') return this.drumStrip?.getReduction() ?? 0;
    if (channelId === 'djeridung') return this.djeridungStrip?.getReduction() ?? 0;
    const value = String(channelId || '');
    if (value.startsWith('drum-piece:')) return this.drumPieceStrips.get(value.slice(11))?.getReduction() ?? 0;
    if (value.startsWith('group:')) return this.groupStrips.get(value.slice(6))?.getReduction() ?? 0;
    const id = value.replace(/^track:/, '');
    return this.trackStrips.get(id)?.getReduction() ?? 0;
  }

  setMaster(value) {
    if (this.session) this.session.master = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) this.masterGain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.015);
  }

  async startDjeridung(settings) {
    await this.init();
    if (!this.djeridungEngine) { this.#syncFxStrips(); if (!this.djeridungEngine) throw new Error('Canal DJERIDUNG indisponível no Mixer.'); }
    return this.djeridungEngine.start(settings);
  }

  updateDjeridung(settings) {
    return this.djeridungEngine?.update(settings) ?? false;
  }

  stopDjeridung() {
    return this.djeridungEngine?.stop() ?? false;
  }

  async play(session) {
    await this.init();
    this.setSession(session);
    if (this.playing) return;
    this.playing = true;
    this.nextStep = 0;
    this.currentStep = -1;
    this.nextStepTime = this.ctx.currentTime + 0.06;
    this.scheduler = globalThis.setInterval(() => this.#scheduleAhead(), 20);
    this.onState('SEQUENCER PLAYING');
  }

  stop() {
    this.playing = false;
    if (this.scheduler !== null) globalThis.clearInterval(this.scheduler);
    this.scheduler = null;
    this.currentStep = -1;
    this.drumEngine?.stopAll(this.ctx?.currentTime ?? 0);
    this.bioacousticEngine?.stopAll(this.ctx?.currentTime ?? 0);
    this.djeridungEngine?.stopScheduledNotes(this.ctx?.currentTime ?? 0);
    this.onStep(-1);
    this.onState(this.recording ? 'REC · SEQUENCER STOPPED' : 'ENGINE READY');
  }

  #scheduleAhead() {
    if (!this.playing || !this.ctx || !this.session) return;
    const horizon = this.ctx.currentTime + 0.13;
    let safety = 0;
    while (this.nextStepTime < horizon && safety < 24) {
      const step = this.nextStep;
      this.#scheduleStep(step, this.nextStepTime);
      this.currentStep = step;
      this.onStep(step);
      this.nextStepTime += stepDurationSeconds(step, this.session.bpm, this.session.swing);
      this.nextStep = nextStepIndex(step, this.session.stepsPerBar || 16);
      safety += 1;
    }
  }

  #scheduleStep(step, when) {
    for (const track of this.session.tracks) {
      if (track.muted) continue;
      if (track.pianoRollEnabled) {
        for (const event of pianoRollEventsAtStep(track.pianoRollNotes, step, this.session.stepsPerLoop, this.session.bpm, this.session.swing)) {
          const { note, durationSeconds } = event;
          this.#triggerTrack(track, when, note.velocity, note.midi, step, durationSeconds);
        }
        continue;
      }
      if (!track.steps[step]) continue;
      const pitch = track.stepPitches?.[step];
      this.#triggerTrack(track, when, 1, Number.isFinite(pitch) ? pitch : null, step);
    }
    if (this.session.djeridungPianoRollEnabled) {
      if (!this.djeridungEngine && this.ctx) this.djeridungEngine = new DjeridungGenerator({ context: this.ctx, destination: this.masterFxInput });
      for (const event of pianoRollEventsAtStep(this.session.djeridungPianoRollNotes, step, this.session.stepsPerLoop, this.session.bpm, this.session.swing)) {
        const { note, durationSeconds } = event;
        this.djeridungEngine?.scheduleNote(note.midi, when, when + durationSeconds, note.velocity);
      }
    }
    const drumHits = (this.drumKit?.slots || []).filter(slot => slot.steps[step] && !slot.muted);
    // If both hi-hat articulations share a step, open is scheduled first so closed wins the choke.
    drumHits.sort((left, right) => Number(left.voice === 'closed-hat') - Number(right.voice === 'closed-hat'));
    for (const slot of drumHits) {
      const destination = this.drumPieceRoutes.get(String(slot.id))?.input || this.drumStrip?.input || undefined;
      this.drumEngine?.schedule(slot, when, destination);
    }
  }

  async audition(track) {
    await this.init();
    this.#triggerTrack(track, this.ctx.currentTime + 0.025, 1.0);
  }

  addSourceBuffer(id, audioBuffer) {
    this.sourceBuffers.set(id, audioBuffer);
  }

  removeSourceBuffer(id) {
    if (String(id) === this.granularLayerSourceId) this.stopGranularLayer();
    this.sourceBuffers.delete(id);
  }

  #makeVoiceGain(when, duration, level) {
    const gain = this.ctx.createGain();
    const attack = Math.max(0.002, (this.session?.tracks?.[0]?.params?.attackMs ?? 2) / 1000);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, level), when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.025, duration));
    return gain;
  }

  #triggerTrack(track, when, velocityMultiplier = 1, midiNote = null, stepIndex = null, durationOverride = null) {
    const params = track.params;
    const source = track.source || { type: 'synth', bankId: null };
    const liveTrackBus = this.trackBuses.get(String(track.id));
    const sourceDestination = liveTrackBus?.input || this.trackStrips.get(String(track.id))?.input || this.masterFxInput || this.masterGain;
    const fallbackTrackLevel = Math.min(0.85, params.velocity * track.volume * velocityMultiplier);
    if (source.type === 'drum') {
      const drumParameters = { ...(source.parameters || {}) };
      if (Number.isFinite(midiNote) && Object.hasOwn(drumParameters, 'pitch')) drumParameters.pitch = midiNoteToFrequency(midiNote);
      if (Number.isFinite(durationOverride) && Object.hasOwn(drumParameters, 'decay')) drumParameters.decay = Math.max(0.04, Math.min(2.5, durationOverride));
      this.drumEngine?.schedule({ id: track.id, trackId: track.id, stepIndex, voice: source.voice, parameters: drumParameters, steps: [], level: liveTrackBus ? 1 : fallbackTrackLevel, pan: liveTrackBus ? 0 : params.pan, chokeGroup: null }, when, sourceDestination);
      return;
    }
    if (source.type === 'bioacoustic') {
      const bioParameters = { ...(source.parameters || {}) };
      if (Number.isFinite(midiNote)) bioParameters.frequency = midiNoteToFrequency(midiNote);
      if (Number.isFinite(durationOverride)) bioParameters.decay = Math.max(0.04, Math.min(2.5, durationOverride / 1.2));
      this.bioacousticEngine?.schedule({ id: track.id, stepIndex, objectId: source.objectId, parameters: bioParameters, level: liveTrackBus ? 1 : fallbackTrackLevel, pan: liveTrackBus ? 0 : params.pan }, when, sourceDestination);
      return;
    }
    const duration = Number.isFinite(durationOverride) ? Math.max(0.02, Math.min(30, durationOverride)) : Math.max(0.045, Math.min(2.5, params.decay));
    const level = Math.min(0.85, (liveTrackBus ? 1 : params.velocity * track.volume) * velocityMultiplier);
    const voiceGain = this.ctx.createGain();
    const envelope = this.ctx.createGain();
    const attack = Math.max(0.001, params.attackMs / 1000);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0001, level), when + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    const fallbackPanner = liveTrackBus ? null : this.ctx.createStereoPanner?.();
    if (fallbackPanner) {
      fallbackPanner.pan.setValueAtTime(params.pan, when);
      envelope.connect(fallbackPanner); fallbackPanner.connect(voiceGain);
    } else envelope.connect(voiceGain);
    voiceGain.gain.value = 1;
    const channelInput = this.trackBuses.get(String(track.id))?.input || this.trackStrips.get(String(track.id))?.input || this.masterFxInput || this.masterGain;
    voiceGain.connect(channelInput);

    const output = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.trackVoiceFilter = true;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(params.filterCutoff, this.ctx.sampleRate * 0.45), when);
    filter.Q.setValueAtTime(params.filterResonance * 18, when);
    output.connect(filter);
    filter.connect(envelope);

    const engine = track.engine;
    const requestedFrequency = midiNote === null ? params.frequency : midiNoteToFrequency(midiNote);
    const base = Math.max(25, Math.min(requestedFrequency, this.ctx.sampleRate * 0.42));
    const scope = {
      trackId: String(track.id), baseFrequency: base, stepIndex,
      pitchRatio: requestedFrequency / Math.max(1, params.frequency),
      oscillators: [], playbackRates: [], filterUpdates: [], parameterUpdates: [],
      pendingSources: 0, finished: false, active: true,
    };
    if (!this.activeTrackVoices.has(scope.trackId)) this.activeTrackVoices.set(scope.trackId, new Set());
    this.activeTrackVoices.get(scope.trackId).add(scope);
    this.currentTrackVoiceScope = scope;
    scope.filterUpdates.push((current, liveBase, time) => {
      filter.frequency.setTargetAtTime?.(Math.min(current.filterCutoff, this.ctx.sampleRate * 0.45), time, 0.015);
      if (!filter.frequency.setTargetAtTime) filter.frequency.setValueAtTime?.(Math.min(current.filterCutoff, this.ctx.sampleRate * 0.45), time);
      filter.Q.setTargetAtTime?.(current.filterResonance * 18, time, 0.015);
      if (!filter.Q.setTargetAtTime) filter.Q.setValueAtTime?.(current.filterResonance * 18, time);
    });
    const stopAt = when + duration + 0.06;

    if (engine === 'GRANULAR') {
      const buffer = track.sourceId ? this.sourceBuffers.get(track.sourceId) : null;
      if (buffer) this.#playGrains(track, buffer, when, duration, output, params, requestedFrequency / Math.max(1, params.frequency));
      else this.#playNoise(output, when, duration, params, 'bandpass');
      this.#finishTrackVoiceScope(scope);
      return;
    }

    if (engine === 'NOISE' || engine === 'PULSE') {
      const source = this.ctx.createBufferSource();
      if (engine === 'PULSE') source.buffer = this.#createPulseBuffer(base);
      else { source.buffer = this.#getNoiseBuffer(); source.loop = true; }
      const shaping = this.ctx.createBiquadFilter();
      shaping.type = engine === 'PULSE' ? 'highpass' : 'bandpass';
      shaping.frequency.setValueAtTime(engine === 'PULSE' ? Math.max(700, params.filterCutoff) : base, when);
      shaping.Q.setValueAtTime(engine === 'PULSE' ? 0.7 : Math.max(0.4, params.noiseColor * 3), when);
      source.connect(shaping); shaping.connect(output);
      this.#registerVoiceSource(source, scope);
      scope.filterUpdates.push((current, liveBase, time) => {
        const frequency = engine === 'PULSE' ? Math.max(700, current.filterCutoff) : liveBase;
        shaping.frequency.setTargetAtTime?.(Math.min(frequency, this.ctx.sampleRate * 0.45), time, 0.015);
        if (!shaping.frequency.setTargetAtTime) shaping.frequency.setValueAtTime?.(Math.min(frequency, this.ctx.sampleRate * 0.45), time);
        if (engine === 'NOISE') {
          const q = Math.max(0.4, current.noiseColor * 3);
          shaping.Q.setTargetAtTime?.(q, time, 0.015);
          if (!shaping.Q.setTargetAtTime) shaping.Q.setValueAtTime?.(q, time);
        }
      });
      source.start(when); source.stop(stopAt);
      this.#finishTrackVoiceScope(scope);
      return;
    }

    if (engine === 'TONE') {
      this.#oscillator('sine', base, output, when, stopAt);
      if (params.harmonics > 1) this.#additive(track, base, output, when, stopAt, Math.min(8, params.harmonics), 0.22);
      this.#finishTrackVoiceScope(scope);
      return;
    }

    if (engine === 'FM') {
      const carrier = this.ctx.createOscillator();
      const modulator = this.ctx.createOscillator();
      const modDepth = this.ctx.createGain();
      carrier.type = 'sine'; modulator.type = 'sine';
      carrier.frequency.setValueAtTime(base, when);
      modulator.frequency.setValueAtTime(base * params.fmRatio, when);
      modDepth.gain.setValueAtTime(base * params.fmIndex, when);
      modulator.connect(modDepth); modDepth.connect(carrier.frequency); carrier.connect(output);
      scope.oscillators.push({ node: carrier, multiplier: 1 });
      scope.parameterUpdates.push((current, liveBase, time) => {
        const modFrequency = Math.max(1, Math.min(liveBase * current.fmRatio, this.ctx.sampleRate * 0.45));
        modulator.frequency.setTargetAtTime?.(modFrequency, time, 0.015);
        if (!modulator.frequency.setTargetAtTime) modulator.frequency.setValueAtTime?.(modFrequency, time);
        const depth = liveBase * current.fmIndex;
        modDepth.gain.setTargetAtTime?.(depth, time, 0.015);
        if (!modDepth.gain.setTargetAtTime) modDepth.gain.setValueAtTime?.(depth, time);
      });
      this.#registerVoiceSource(carrier, scope); this.#registerVoiceSource(modulator, scope);
      carrier.start(when); modulator.start(when); carrier.stop(stopAt); modulator.stop(stopAt);
      this.#finishTrackVoiceScope(scope);
      return;
    }

    if (engine === 'ADD') {
      this.#additive(track, base, output, when, stopAt, params.harmonics, 1);
      this.#finishTrackVoiceScope(scope);
      return;
    }

    if (engine === 'SUB') {
      const oscillator = this.ctx.createOscillator();
      const lowpass = this.ctx.createBiquadFilter();
      oscillator.type = 'sawtooth'; oscillator.frequency.setValueAtTime(base, when);
      lowpass.type = 'lowpass'; lowpass.frequency.setValueAtTime(params.filterCutoff, when);
      lowpass.Q.setValueAtTime(params.filterResonance * 20, when);
      oscillator.connect(lowpass); lowpass.connect(output);
      scope.filterUpdates.push((current, liveBase, time) => {
        lowpass.frequency.setTargetAtTime?.(Math.min(current.filterCutoff, this.ctx.sampleRate * 0.45), time, 0.015);
        if (!lowpass.frequency.setTargetAtTime) lowpass.frequency.setValueAtTime?.(Math.min(current.filterCutoff, this.ctx.sampleRate * 0.45), time);
        lowpass.Q.setTargetAtTime?.(current.filterResonance * 20, time, 0.015);
        if (!lowpass.Q.setTargetAtTime) lowpass.Q.setValueAtTime?.(current.filterResonance * 20, time);
      });
      scope.oscillators.push({ node: oscillator, multiplier: 1 });
      this.#registerVoiceSource(oscillator, scope);
      oscillator.start(when); oscillator.stop(stopAt);
      this.#finishTrackVoiceScope(scope);
    }
  }

  #oscillator(type, frequency, destination, when, stopAt, gainValue = 1) {
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    oscillator.type = type;
    oscillator.trackVoiceOscillator = true;
    oscillator.frequency.setValueAtTime(frequency, when);
    gain.gain.value = gainValue;
    oscillator.connect(gain); gain.connect(destination);
    oscillator.start(when); oscillator.stop(stopAt);
    const scope = this.currentTrackVoiceScope;
    if (scope) {
      scope.oscillators.push({ node: oscillator, multiplier: Number(frequency) / Math.max(1, scope.baseFrequency) });
      this.#registerVoiceSource(oscillator, scope);
    }
  }

  #additive(track, base, destination, when, stopAt, partials, scale = 1) {
    const p = track.params;
    const count = Math.max(1, Math.min(32, Math.round(partials)));
    let total = 0;
    const weights = [];
    for (let n = 1; n <= count; n += 1) {
      let weight = 1 / (n ** (1 + p.harmonicTilt));
      if (p.harmonicProfile === 'Odd' && n % 2 === 0) weight = 0;
      if (p.harmonicProfile === 'Even' && n % 2 === 1) weight = 0;
      if (p.harmonicProfile === 'Bell') weight *= Math.exp(-0.16 * n);
      if (p.harmonicProfile === 'Formant') weight *= Math.exp(-(((n - 5) / 2.7) ** 2));
      const frequency = p.harmonicProfile === 'Inharmonic' ? base * (n ** 1.035) : base * n;
      if (frequency >= this.ctx.sampleRate * 0.46) break;
      weights.push({ n, frequency, weight }); total += Math.abs(weight);
    }
    const normalization = total > 0 ? 1 / total : 1;
    for (const partial of weights) this.#oscillator('sine', partial.frequency, destination, when, stopAt,
      partial.weight * normalization * scale * 2.5);
  }

  #getNoiseBuffer() {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;
    return buffer;
  }

  #createPulseBuffer(frequency) {
    const rate = this.ctx.sampleRate;
    const length = Math.max(512, Math.round(rate * 0.22));
    const buffer = this.ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    let position = 0;
    const interval = Math.max(12, Math.round(rate / Math.max(5, Math.min(150, frequency))));
    while (position < length) {
      const clickLength = Math.min(length - position, Math.max(12, Math.round(rate * 0.0015)));
      const sign = Math.random() > 0.5 ? 1 : -1;
      for (let i = 0; i < clickLength; i += 1) data[position + i] += sign * Math.exp(-i / (clickLength * 0.18)) * (Math.random() * 0.5 + 0.5);
      position += interval + Math.round(Math.random() * interval * 0.3);
    }
    return buffer;
  }

  #playNoise(output, when, duration, params, filterType = 'bandpass') {
    const source = this.ctx.createBufferSource(); source.buffer = this.#getNoiseBuffer(); source.loop = true;
    const filter = this.ctx.createBiquadFilter(); filter.type = filterType;
    filter.frequency.setValueAtTime(params.filterCutoff, when); filter.Q.value = Math.max(0.3, params.filterResonance * 10);
    source.connect(filter); filter.connect(output); source.start(when); source.stop(when + duration);
  }

  #playGrains(track, buffer, when, duration, output, params, pitchRatio = 1) {
    const grainSeconds = Math.max(0.012, params.grainMs / 1000);
    const count = Math.max(1, Math.min(48, Math.round(params.grainDensity * Math.min(duration, 1.5))));
    const hop = duration / count;
    for (let grain = 0; grain < count; grain += 1) {
      const source = this.ctx.createBufferSource(); source.buffer = buffer;
      const jitter = (Math.random() * 2 - 1) * params.pitchJitter;
      source.playbackRate.setValueAtTime(pitchRatio * (2 ** (jitter / 12)), when + grain * hop);
      const maxOffset = Math.max(0, buffer.duration - grainSeconds - 0.002);
      const offset = Math.random() * maxOffset * params.positionSpread + (1 - params.positionSpread) * maxOffset * ((grain / Math.max(1, count - 1)) % 1);
      const grainGain = this.ctx.createGain();
      const startAt = when + grain * hop;
      grainGain.gain.setValueAtTime(0.0001, startAt);
      const trackLevel = this.trackBuses.has(String(track.id)) ? 1 : params.velocity * track.volume;
      grainGain.gain.linearRampToValueAtTime(Math.max(0.0001, trackLevel / Math.sqrt(count)), startAt + 0.004);
      grainGain.gain.setValueAtTime(Math.max(0.0001, trackLevel / Math.sqrt(count)), startAt + grainSeconds * 0.7);
      grainGain.gain.exponentialRampToValueAtTime(0.0001, startAt + grainSeconds);
      source.connect(grainGain); grainGain.connect(output);
      try {
        source.start(startAt, Math.max(0, Math.min(maxOffset, offset)), grainSeconds);
        const scope = this.currentTrackVoiceScope;
        if (scope) {
          const original = Number(source.playbackRate.value) || 1;
          scope.playbackRates.push({ node: source, original });
          this.#registerVoiceSource(source, scope);
        }
      } catch { /* skip invalid grain */ }
    }
  }

  async auditionTrack(track) {
    await this.init();
    this.#triggerTrack(track, this.ctx.currentTime + 0.03, 1.25);
  }

  async startRecording(session) {
    await this.init();
    if (session) this.setSession(session);
    if (!this.captureNode && !this.workletNode) throw new Error('O navegador permite síntese, mas não oferece captura PCM compatível para REC. Atualize o Safari.');
    if (this.recording) return;
    this.recordChunksL = []; this.recordChunksR = []; this.recordedFrames = 0;
    this.recording = true;
    this.workletNode?.port.postMessage({ type: 'start' });
    this.onState('REC · GRAVANDO MASTER');
  }

  async stopRecording() {
    if (!this.recording && this.recordedFrames === 0) return null;
    this.recording = false;
    if (this.workletNode) {
      await new Promise(resolve => {
        this.stopResolver = resolve;
        this.workletNode.port.postMessage({ type: 'stop' });
        globalThis.setTimeout(() => { this.stopResolver?.(); this.stopResolver = null; }, 1500);
      });
    }
    const frames = this.recordedFrames;
    if (frames < 128) {
      this.recordChunksL = []; this.recordChunksR = []; this.recordedFrames = 0;
      throw new Error('Gravação muito curta. Grave pelo menos um segundo e tente novamente.');
    }
    const left = new Float32Array(frames); const right = new Float32Array(frames);
    let offset = 0;
    for (const chunk of this.recordChunksL) { left.set(chunk.subarray(0, Math.min(chunk.length, frames - offset)), offset); offset += chunk.length; }
    offset = 0;
    for (const chunk of this.recordChunksR) { right.set(chunk.subarray(0, Math.min(chunk.length, frames - offset)), offset); offset += chunk.length; }
    const sampleRate = this.ctx?.sampleRate || this.sampleRate;
    const blob = encodeWav24(left, right, sampleRate);
    const result = { id: nowId(), blob, duration: frames / sampleRate, sampleRate };
    this.recordChunksL = []; this.recordChunksR = []; this.recordedFrames = 0;
    this.onState('GRAVAÇÃO FINALIZADA');
    return result;
  }

  destroy() {
    this.stop();
    this.stopGranularLayer();
    this.recording = false;
    for (const node of [
      this.captureNode, this.workletNode, this.masterGain, this.outputBus, this.limiterNode, this.limiterFallback,
      this.drumBusVolume, this.drumBusPanner, this.djeridungBus,
      this.limiterBypassGain, this.limiterWetGain, this.meterSplitter, this.meterLeft, this.meterRight,
      this.meterSilenceGain, this.keepAliveGain,
    ]) {
      try { node?.disconnect(); } catch { /* already disconnected */ }
    }
    try { this.workletNode?.port?.close?.(); } catch { /* port already closed */ }
    try { this.keepAliveOscillator?.stop(); } catch { /* oscillator already stopped */ }
    try { this.keepAliveOscillator?.disconnect(); } catch { /* already disconnected */ }
    this.drumEngine?.destroy();
    this.drumEngine = null;
    this.bioacousticEngine?.destroy();
    this.bioacousticEngine = null;
    this.djeridungEngine?.destroy();
    this.djeridungEngine = null;
    for (const strip of this.trackStrips.values()) strip.dispose();
    this.trackStrips.clear();
    for (const strip of this.drumPieceStrips.values()) strip.dispose();
    this.drumPieceStrips.clear();
    for (const route of this.trackRoutes.values()) this.#disposeMixerRoute(route);
    this.trackRoutes.clear();
    for (const route of this.drumPieceRoutes.values()) this.#disposeMixerRoute(route);
    this.drumPieceRoutes.clear();
    for (const bus of this.groupBuses.values()) {
      bus.strip.dispose();
      for (const node of bus.nodes || []) { try { node.disconnect(); } catch { /* already disconnected */ } }
    }
    this.groupBuses.clear();
    this.groupStrips.clear();
    try { this.drumBusGate?.disconnect(); } catch { /* already disconnected */ }
    this.drumBusGate = null;
    this.drumBusVolume = null; this.drumBusPanner = null;
    this.djeridungStrip?.dispose(); this.djeridungStrip = null;
    this.#disposeMixerRoute(this.djeridungRoute); this.djeridungRoute = null;
    this.djeridungBus = null;
    for (const bus of this.trackBuses.values()) for (const node of bus.nodes || []) { try { node.disconnect(); } catch { /* already disconnected */ } }
    this.trackBuses.clear();
    this.drumStrip?.dispose(); this.drumStrip = null;
    this.masterStrip?.dispose(); this.masterStrip = null;
    this.masterFxInput = null;
    this.outputBus = null; this.limiterNode = null; this.limiterFallback = null;
    this.limiterBypassGain = null; this.limiterWetGain = null; this.limiterMode = null;
    this.keepAliveOscillator = null; this.keepAliveGain = null;
    this.meterSplitter = null; this.meterLeft = null; this.meterRight = null; this.meterSilenceGain = null;
    this.meterLeftData = null; this.meterRightData = null; this.peakHoldDbfs = -120; this.peakHoldRemaining = 0; this.lastMeterTime = null;
    this.drumKit = null;
    this.activeTrackVoices.clear();
    this.currentTrackVoiceScope = null;
    this.ctx?.close();
    this.ctx = null; this.masterGain = null; this.captureNode = null;
  }
}
