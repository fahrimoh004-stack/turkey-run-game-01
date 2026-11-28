// Turkey Run — tiny synthesised sound effects.
//
// No audio files: every sound is an oscillator (or a burst of noise) shaped
// by a gain envelope, so the game stays offline and self-contained. Sounds
// are created lazily on the first user gesture, which is when browsers allow
// audio to start.

/** Create the sound board. Muted state survives across restarts. */
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** One oscillator note with a quick attack and an exponential fade. */
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  /** A short burst of filtered noise, for thuds and flaps. */
  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  return {
    /** A bright gobble-chirp when the turkey jumps. */
    jump() {
      tone(520, 0.12, 'square', 0.08, 880);
    },
    /** A soft flap while the turkey is airborne. */
    flap() {
      noise(0.08, 0.05, 900);
    },
    /** A two-note ding for corn. */
    pickup() {
      tone(880, 0.09, 'sine', 0.1);
      setTimeout(() => tone(1320, 0.12, 'sine', 0.1), 70);
    },
    /** A golden-feather arpeggio. */
    feather() {
      [660, 880, 1100].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.1), i * 80));
    },
    /** A dull thud when the turkey hits something. */
    hit() {
      noise(0.22, 0.22, 320);
      tone(140, 0.25, 'sawtooth', 0.12, 60);
    },
    /** A rising whoosh for a dash. */
    dash() {
      noise(0.18, 0.08, 2400);
    },
    /** A sad descending line for being caught. */
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'sawtooth', 0.09), i * 160));
    },
    /** A cheerful fanfare for escaping. */
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 120));
    },
    /** Toggle sound on and off; returns the new muted state. */
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
