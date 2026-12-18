class InsectariumMicRecorder extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.active = false;
    this.maxFrames = Math.max(128, Number(options.processorOptions?.maxFrames) || sampleRate * 180);
    this.frames = 0;
    this.chunkSize = 4096;
    this.left = new Float32Array(this.chunkSize);
    this.right = new Float32Array(this.chunkSize);
    this.offset = 0;
    this.port.onmessage = event => {
      if (event.data?.type === 'start') {
        this.active = true;
        this.frames = 0;
        this.offset = 0;
      } else if (event.data?.type === 'stop') {
        this.active = false;
        this.#flush();
        this.port.postMessage({ type: 'stopped' });
      }
    };
  }

  #flush() {
    if (!this.offset) return;
    const left = this.left.slice(0, this.offset);
    const right = this.right.slice(0, this.offset);
    this.port.postMessage({ type: 'chunk', left: left.buffer, right: right.buffer }, [left.buffer, right.buffer]);
    this.left = new Float32Array(this.chunkSize);
    this.right = new Float32Array(this.chunkSize);
    this.offset = 0;
  }

  process(inputs, outputs) {
    for (const channel of outputs[0] || []) channel.fill(0);
    if (!this.active) return true;
    const input = inputs[0] || [];
    const left = input[0];
    const right = input[1] || left;
    if (!left) return true;
    for (let index = 0; index < left.length; index += 1) {
      if (this.frames >= this.maxFrames) {
        this.active = false;
        this.#flush();
        this.port.postMessage({ type: 'limit' });
        this.port.postMessage({ type: 'stopped' });
        break;
      }
      this.left[this.offset] = left[index];
      this.right[this.offset] = right[index] || 0;
      this.offset += 1;
      this.frames += 1;
      if (this.offset === this.chunkSize) this.#flush();
    }
    return true;
  }
}
registerProcessor('insectarium-mic-recorder', InsectariumMicRecorder);
