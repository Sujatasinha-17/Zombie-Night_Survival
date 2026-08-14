// audio.js — all sound effects & music, synthesized with WebAudio (zero external assets, 100% free)
window.ZNS = window.ZNS || {};

ZNS.audio = (function () {
  let ctx = null;
  let masterGain = null;
  let ambientNodes = null;
  let muted = ZNS.storage.isMuted();

  function ensureCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.6;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone({ freq = 440, type = 'sine', duration = 0.1, volume = 0.3, freqEnd = null, delay = 0 }) {
    const c = ensureCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    const start = c.currentTime + delay;
    osc.frequency.setValueAtTime(freq, start);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), start + duration);
    }
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain).connect(masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function noiseBurst({ duration = 0.15, volume = 0.25, delay = 0 }) {
    const c = ensureCtx();
    const bufferSize = c.sampleRate * duration;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const gain = c.createGain();
    gain.gain.setValueAtTime(volume, c.currentTime + delay);
    src.connect(gain).connect(masterGain);
    src.start(c.currentTime + delay);
  }

  return {
    init() { ensureCtx(); },

    setMuted(v) {
      muted = v;
      ZNS.storage.setMuted(v);
      if (masterGain) masterGain.gain.value = v ? 0 : 0.6;
    },
    isMuted() { return muted; },
    toggleMuted() { this.setMuted(!muted); return muted; },

    playShoot(weaponType = 'pistol') {
      const map = {
        pistol: { freq: 620, freqEnd: 180, duration: 0.09, volume: 0.22 },
        shotgun: { freq: 300, freqEnd: 90, duration: 0.18, volume: 0.3 },
        smg: { freq: 700, freqEnd: 220, duration: 0.06, volume: 0.16 },
        rifle: { freq: 500, freqEnd: 140, duration: 0.11, volume: 0.26 },
      };
      const p = map[weaponType] || map.pistol;
      tone({ ...p, type: 'sawtooth' });
      noiseBurst({ duration: p.duration, volume: p.volume * 0.5 });
    },

    playReload() {
      tone({ freq: 260, freqEnd: 420, duration: 0.12, type: 'square', volume: 0.15 });
      tone({ freq: 420, freqEnd: 260, duration: 0.12, type: 'square', volume: 0.15, delay: 0.15 });
    },

    playHit() {
      noiseBurst({ duration: 0.08, volume: 0.2 });
      tone({ freq: 150, freqEnd: 60, duration: 0.1, type: 'sawtooth', volume: 0.15 });
    },

    playZombieGrowl() {
      tone({ freq: 90 + Math.random() * 30, freqEnd: 40, duration: 0.35, type: 'sawtooth', volume: 0.12 });
    },

    playZombieDeath() {
      noiseBurst({ duration: 0.2, volume: 0.22 });
      tone({ freq: 200, freqEnd: 30, duration: 0.3, type: 'square', volume: 0.15 });
    },

    playPickup() {
      tone({ freq: 500, freqEnd: 900, duration: 0.12, type: 'sine', volume: 0.25 });
    },

    playCoin() {
      tone({ freq: 800, freqEnd: 1200, duration: 0.08, type: 'triangle', volume: 0.2 });
    },

    playPowerup() {
      tone({ freq: 400, freqEnd: 1000, duration: 0.25, type: 'sine', volume: 0.25 });
      tone({ freq: 600, freqEnd: 1400, duration: 0.25, type: 'sine', volume: 0.2, delay: 0.08 });
    },

    playWaveStart() {
      tone({ freq: 110, freqEnd: 220, duration: 0.4, type: 'sawtooth', volume: 0.2 });
    },

    playPlayerHurt() {
      noiseBurst({ duration: 0.12, volume: 0.28 });
      tone({ freq: 180, freqEnd: 70, duration: 0.15, type: 'square', volume: 0.2 });
    },

    playGameOver() {
      tone({ freq: 300, freqEnd: 60, duration: 0.9, type: 'sawtooth', volume: 0.25 });
    },

    playUiClick() {
      tone({ freq: 500, duration: 0.05, type: 'square', volume: 0.12 });
    },

    startAmbient() {
      if (ambientNodes) return;
      const c = ensureCtx();
      const osc1 = c.createOscillator();
      const osc2 = c.createOscillator();
      const gain = c.createGain();
      osc1.type = 'sine'; osc1.frequency.value = 55;
      osc2.type = 'sine'; osc2.frequency.value = 58;
      gain.gain.value = 0.04;
      osc1.connect(gain); osc2.connect(gain);
      gain.connect(masterGain);
      osc1.start(); osc2.start();
      ambientNodes = { osc1, osc2, gain };
    },

    stopAmbient() {
      if (!ambientNodes) return;
      try {
        ambientNodes.osc1.stop();
        ambientNodes.osc2.stop();
      } catch (e) {}
      ambientNodes = null;
    },
  };
})();
