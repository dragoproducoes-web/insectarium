class InsectariumRecorderProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.recording = false;
    this.chunkSize = 16384;
    this.left = new Float32Array(this.chunkSize);
    this.right = new Float32Array(this.chunkSize);
    this.offset = 0;
    this.port.onmessage = event => {
      if (event.data?.type === 'start') {
        this.recording = true;
        this.left = new Float32Array(this.chunkSize);
        this.right = new Float32Array(this.chunkSize);
        this.offset = 0;
      } else if (event.data?.type === 'stop') {
        this.recording = false;
        this.flush();
        this.port.postMessage({ type: 'stopped' });
      }
    };
  }

  flush() {
    if (!this.offset) return;
    const left = this.left.slice(0, this.offset);
    const right = this.right.slice(0, this.offset);
    this.port.postMessage({ type: 'chunk', left: left.buffer, right: right.buffer }, [left.buffer, right.buffer]);
    this.left = new Float32Array(this.chunkSize);
    this.right = new Float32Array(this.chunkSize);
    this.offset = 0;
  }

  process(inputs, outputs) {
    const input = inputs[0] || [];
    const output = outputs[0] || [];
    const leftIn = input[0];
    const rightIn = input[1] || leftIn;
    if (leftIn) {
      if (output[0]) output[0].set(leftIn);
      if (output[1]) output[1].set(rightIn || leftIn);
      if (this.recording) {
        for (let i = 0; i < leftIn.length; i += 1) {
          this.left[this.offset] = leftIn[i];
          this.right[this.offset] = rightIn ? rightIn[i] : leftIn[i];
          this.offset += 1;
          if (this.offset === this.chunkSize) this.flush();
        }
      }
    } else {
      for (const channel of output) channel.fill(0);
    }
    return true;
  }
}

registerProcessor('insectarium-pcm-recorder', InsectariumRecorderProcessor);
