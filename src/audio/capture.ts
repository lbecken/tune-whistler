// The recording's timeline from the capture worklet's blocks (DECISIONS.md D21). Pure, so it can
// be tested without a browser.
//
// public/worklets/capture-processor.js posts each block with the context frame of its first
// sample. Normally each block starts where the previous one ended. When it starts later, samples
// were lost (an audio-thread underrun, a suspended context): the gap is filled with zeros so the
// take's timeline stays true (note lengths and the metronome alignment of everything after it),
// and remembered. The zeros are then digital silence inside sound, which the analysis bridges
// like any other capture dropout (src/dsp/dropout.ts) when the gap is short enough (≤ 40 ms).
// When a block starts earlier (overlap, a duplicated block), the samples for times already
// recorded are dropped: the first delivery of a time is kept and the timeline never runs
// backwards.
import { type SampleRange, findDropouts, rangeStats } from '../dsp/dropout';

/** Longest gap filled with zeros (s). A longer gap is filled with this much: the take's timeline after it is then early by the rest. */
export const MAX_GAP_PAD_SEC = 1;

/** At most this many positions are listed per kind. */
export const MAX_LISTED = 20;

export interface DropoutStats {
  /** Gaps in the delivered frames: samples lost before they reached the recorder. */
  lost: { count: number; totalMs: number; maxMs: number; /** Where (s into the take), the first MAX_LISTED. */ atSec: number[] };
  /** Blocks that started before the previous one ended: count and the samples dropped (ms). */
  overlaps: { count: number; totalMs: number };
  /**
   * Short runs of digital silence inside sound in the recorded take (findDropouts): what the
   * analysis bridges. Includes padded gaps of ≤ 40 ms inside sound and zero blocks inserted
   * before the recorder (by the browser or the operating system), which leave no frame gap.
   */
  zeroRuns: { count: number; totalMs: number; maxMs: number; /** Where (s into the take), the first MAX_LISTED. */ atSec: number[] };
}

export class CaptureTimeline {
  readonly sampleRate: number;
  private readonly maxPad: number;
  /** Context frame of the next expected sample (-1 before the first block). */
  private next = -1;
  /** Samples output so far. */
  private written = 0;
  /** Padded gaps, as sample ranges of the output (lostSamples may be more than the padding). */
  readonly gaps: Array<SampleRange & { lostSamples: number }> = [];
  overlapCount = 0;
  overlapSamples = 0;

  constructor(sampleRate: number, maxPadSec = MAX_GAP_PAD_SEC) {
    this.sampleRate = sampleRate;
    this.maxPad = Math.round(maxPadSec * sampleRate);
  }

  /** Samples output so far. */
  get length(): number {
    return this.written;
  }

  /**
   * The chunks to append for a block whose first sample has context frame `frame` (undefined:
   * assume it follows on). Returns zero padding and/or the block, possibly trimmed; may be empty.
   */
  accept(frame: number | undefined, samples: Float32Array): Float32Array[] {
    const out: Float32Array[] = [];
    let block = samples;
    if (this.next >= 0 && frame !== undefined && Number.isFinite(frame)) {
      const gap = frame - this.next;
      if (gap > 0) {
        const pad = Math.min(gap, this.maxPad);
        out.push(new Float32Array(pad));
        this.gaps.push({ start: this.written, end: this.written + pad, lostSamples: gap });
        this.written += pad;
      } else if (gap < 0) {
        const drop = Math.min(-gap, block.length);
        this.overlapCount++;
        this.overlapSamples += drop;
        block = block.subarray(drop);
      }
    }
    if (block.length > 0) {
      out.push(block);
      this.written += block.length;
    }
    const end = (frame ?? this.next) + samples.length;
    this.next = this.next < 0 ? end : Math.max(this.next, end);
    return out;
  }

  /** The counts for CaptureInfo, with the zero runs found in the finished take `audio`. */
  stats(audio: Float32Array): DropoutStats {
    const sr = this.sampleRate;
    const ms = (s: number) => Math.round((s / sr) * 10000) / 10;
    const lost = this.gaps.reduce((s, g) => s + g.lostSamples, 0);
    const maxLost = this.gaps.reduce((s, g) => Math.max(s, g.lostSamples), 0);
    const runs = findDropouts(audio, sr);
    return {
      lost: { count: this.gaps.length, totalMs: ms(lost), maxMs: ms(maxLost), atSec: this.gaps.slice(0, MAX_LISTED).map((g) => Math.round((g.start / sr) * 1000) / 1000) },
      overlaps: { count: this.overlapCount, totalMs: ms(this.overlapSamples) },
      zeroRuns: { ...rangeStats(runs, sr), atSec: runs.slice(0, MAX_LISTED).map((r) => Math.round((r.start / sr) * 1000) / 1000) },
    };
  }
}
