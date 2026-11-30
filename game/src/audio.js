// Lullock's sound, made in code: a soft pad that plays itself, and a chime
// when a ring settles. No audio files, no network. The pad quiets as the
// scene dims, so the whole session gets softer together. Everything is
// guarded: a browser with no audio just plays silent.

const PAD_NOTES = [130.81, 164.81, 196.0, 261.63]; // C3 E3 G3 C4, a calm major chord
const CHIME_NOTES = [523.25, 659.25, 783.99]; // C5 E5 G5, one per ring, outer first

export class LullabyAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.padGain = null;
    this.muted = false;
    this.baseVolume = 0.5;
  }

  /** Start the sound. Call from a user gesture: browsers demand one. */
  ensure() {
    try {
      if (this.context) {
        if (this.context.state === 'suspended') void this.context.resume();
        return;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      this.context = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.baseVolume;
      this.master.connect(ctx.destination);
      // The pad: four slow sines through one low filter that breathes.
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 700;
      filter.Q.value = 0.4;
      this.padGain = ctx.createGain();
      this.padGain.gain.value = 0.05;
      this.padGain.connect(filter);
      filter.connect(this.master);
      for (const freq of PAD_NOTES) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.detune.value = (Math.random() - 0.5) * 6;
        osc.connect(this.padGain);
        osc.start();
      }
      // A slow swell on the filter, so the pad never sits still.
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.05;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 320;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } catch {
      this.context = null;
    }
  }

  /** The scene's dim, 0..1: the pad quiets as the light fades. */
  setDim(dim) {
    if (!this.context || !this.master) return;
    try {
      const target = this.muted ? 0 : this.baseVolume * (1 - 0.55 * dim);
      this.master.gain.setTargetAtTime(target, this.context.currentTime, 1.2);
    } catch {
      // Silence is always acceptable.
    }
  }

  /** A soft two-note chime for a ring settling: the ring's own note, then its fifth. */
  chime(ringIndex) {
    if (!this.context || !this.master) return;
    try {
      const ctx = this.context;
      const now = ctx.currentTime;
      const notes = [CHIME_NOTES[ringIndex] ?? CHIME_NOTES[0], (CHIME_NOTES[ringIndex] ?? CHIME_NOTES[0]) * 1.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now + i * 0.18);
        gain.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.1, now + i * 0.18 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 2.8);
        osc.connect(gain);
        gain.connect(this.master);
        osc.start(now + i * 0.18);
        osc.stop(now + i * 0.18 + 3);
      });
    } catch {
      // Silence is always acceptable.
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.context && this.master) {
      try {
        this.master.gain.setTargetAtTime(this.muted ? 0 : this.baseVolume, this.context.currentTime, 0.2);
      } catch {
        // Silence is always acceptable.
      }
    }
    return this.muted;
  }
}
