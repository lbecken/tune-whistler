// AudioWorklet that forwards microphone audio to the main thread in blocks of 2048 samples,
// together with the context frame of each block's first sample (used to line the recording up
// with the metronome clicks, and to notice lost or overlapping blocks: src/audio/capture.ts).
// Plain JS in public/ so it loads without bundling.
class CaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.size = 2048;
    this.buf = new Float32Array(this.size);
    this.n = 0;
    this.firstFrame = 0;
    this.active = true;
    this.port.onmessage = (e) => {
      if (e.data === 'stop') {
        this.flush();
        this.active = false;
        this.port.postMessage({ done: true });
      }
    };
  }

  flush() {
    if (this.n === 0) return;
    const out = this.buf.slice(0, this.n);
    this.port.postMessage({ frame: this.firstFrame, samples: out }, [out.buffer]);
    this.n = 0;
  }

  process(inputs) {
    if (!this.active) return false;
    const input = inputs[0];
    if (!input || input.length === 0 || !input[0]) return true;
    const len = input[0].length;
    const channels = input.length;
    for (let i = 0; i < len; i++) {
      if (this.n === 0) this.firstFrame = currentFrame + i;
      let v = input[0][i];
      if (channels > 1) {
        for (let c = 1; c < channels; c++) v += input[c][i];
        v /= channels;
      }
      this.buf[this.n++] = v;
      if (this.n === this.size) this.flush();
    }
    return true;
  }
}

registerProcessor('capture-processor', CaptureProcessor);
