import { LookaheadLimiterCore } from './limiter-core.js';

class InsectariumLookaheadLimiter extends AudioWorkletProcessor {
  constructor(options = {}) {
    super();
    const config = options.processorOptions || {};
    this.core = new LookaheadLimiterCore(sampleRate, config);
    this.port.onmessage = event => {
      const data = event.data;
      if (data?.type === 'configure') this.core.configure(data.config || {});
      else if (data?.type === 'reset') this.core.reset();
    };
  }

  process(inputs, outputs) {
    const input = inputs[0] || [];
    const output = outputs[0] || [];
    if (!output.length) return true;
    this.core.processBlock(input, output);
    return true;
  }
}

registerProcessor('insectarium-lookahead-limiter', InsectariumLookaheadLimiter);
