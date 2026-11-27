// All sound is synthesized with WebAudio: no audio files, so the game plays fully
// offline from its own folder. Every effect is a tiny oscillator recipe.
window.GR = window.GR || {};

GR.Audio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume || 0.08, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + seconds + 0.02);
  }

  return {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    jump:   function () { tone(320, 760, 0.14, 'square', 0.06); },
    duck:   function () { tone(300, 160, 0.09, 'square', 0.045); },
    corn:   function () { tone(880, 1320, 0.09, 'triangle', 0.09); tone(1320, 1760, 0.1, 'triangle', 0.07, 0.06); },
    near:   function () { tone(1180, 1180, 0.06, 'sawtooth', 0.05); },
    hurt:   function () { tone(220, 70, 0.28, 'sawtooth', 0.12); tone(140, 55, 0.3, 'square', 0.08, 0.03); },
    knife:  function () { tone(1900, 500, 0.11, 'sawtooth', 0.035); },
    splash: function () { tone(400, 120, 0.16, 'triangle', 0.06); },
    caught: function () { tone(392, 392, 0.16, 'square', 0.09); tone(330, 330, 0.16, 'square', 0.09, 0.17); tone(262, 196, 0.34, 'square', 0.1, 0.34); },
    free:   function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, f, 0.16, 'triangle', 0.09, i * 0.11); }); },
  };
})();
