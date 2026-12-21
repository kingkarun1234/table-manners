/* =====================================================================
   PING — 60fps Particle FX, Web Audio Synth, Haptics & Clean Vector Icons
   ===================================================================== */

window.PING_ENGINE = (() => {
  let audioCtx = null;
  let fxCanvas = null;
  let fxCtx = null;
  let particles = [];
  let fxRaf = null;
  let lastFxTime = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur = 0.08, type = "sine", vol = 0.06, delay = 0, freqEnd = null) {
    if (window.PING_APP && !window.PING_APP.state.sound) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    } catch {}
  }

  function noiseBurst(dur = 0.22, vol = 0.08, lp = 900) {
    if (window.PING_APP && !window.PING_APP.state.sound) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = lp;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {}
  }

  function vib(p) {
    try { if (navigator.vibrate) navigator.vibrate(p); } catch {}
  }

  const sfx = {
    tap:     () => { tone(540, 0.04, "triangle", 0.04); vib(8); },
    clack:   () => { tone(190 + Math.random() * 140, 0.045, "triangle", 0.055, 0, 95); vib(6); },
    peg:     (spd = 1) => { tone(680 + Math.min(350, spd * 25), 0.024, "square", 0.028, 0, 320); vib(4); },
    flip:    () => { tone(420, 0.055, "triangle", 0.04, 0, 620); vib(10); },
    splash:  () => { noiseBurst(0.24, 0.07, 1600); tone(380, 0.14, "sine", 0.055, 0, 820); vib([20, 15, 25]); },
    bounce:  () => { tone(280, 0.06, "sine", 0.055, 0, 180); vib(12); },
    go:      () => { tone(587, 0.12, "triangle", 0.07); tone(880, 0.2, "sine", 0.07, 0.05); vib([25, 15, 35]); },
    win:     () => { tone(523.25, 0.1, "sine", 0.06); tone(659.25, 0.12, "sine", 0.06, 0.065); tone(783.99, 0.18, "sine", 0.065, 0.13); vib(24); },
    drink:   () => { tone(240, 0.12, "sawtooth", 0.04, 0, 160); tone(180, 0.16, "sawtooth", 0.035, 0.09, 110); vib([45, 25, 45]); },
    tick:    (pitch = 880) => { tone(pitch, 0.03, "triangle", 0.04); },
    boom:    () => { noiseBurst(0.55, 0.14, 520); tone(120, 0.45, "sawtooth", 0.09, 0, 28); vib([140, 40, 180]); }
  };

  /* Global confetti / spark bursts on #fx-canvas */
  function initFx() {
    fxCanvas = document.getElementById("fx-canvas");
    if (!fxCanvas) return;
    fxCtx = fxCanvas.getContext("2d");
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      fxCanvas.width = Math.floor(window.innerWidth * dpr);
      fxCanvas.height = Math.floor(window.innerHeight * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
  }

  function burst(x, y, colors = ["#ff4d6d", "#00e5a0", "#ffb703", "#00bbf9", "#f72585"], count = 34, power = 320) {
    if (!fxCanvas) initFx();
    if (!fxCtx) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = power * (0.32 + Math.random() * 0.78);
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90,
        size: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 14,
        color: colors[i % colors.length],
        life: 0.75 + Math.random() * 0.55,
        age: 0,
        shape: i % 3 === 0 ? "circle" : "rect"
      });
    }
    if (!fxRaf) {
      lastFxTime = performance.now();
      fxRaf = requestAnimationFrame(stepFx);
    }
  }

  function stepFx(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - lastFxTime) / 1000));
    lastFxTime = now;
    const w = window.innerWidth, h = window.innerHeight;
    fxCtx.clearRect(0, 0, w, h);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      p.vy += 680 * dt; // gravity
      p.vx *= Math.pow(0.28, dt); // air drag
      p.vy *= Math.pow(0.45, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const alpha = Math.max(0, 1 - Math.pow(p.age / p.life, 1.8));
      fxCtx.save();
      fxCtx.globalAlpha = alpha;
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.shape === "circle") {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        fxCtx.fill();
      } else {
        fxCtx.fillRect(-p.size * 0.65, -p.size * 0.35, p.size * 1.3, p.size * 0.7);
      }
      fxCtx.restore();
    }

    if (particles.length > 0) fxRaf = requestAnimationFrame(stepFx);
    else { fxCtx.clearRect(0, 0, w, h); fxRaf = null; }
  }

  /* Clean crisp inline SVG icons (no emoji clutter) */
  function icon(name, size = 18) {
    const p = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"`;
    const map = {
      bottle: `<svg ${p}><path d="M10 2h4v4l3 4v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10l3-4Z"/><path d="M7 14h10"/></svg>`,
      crown:  `<svg ${p}><path d="m2 18 2-11 5 5 3-7 3 7 5-5 2 11Z"/><path d="M4 21h16"/></svg>`,
      cup:    `<svg ${p}><path d="M5 4h14l-1.5 15a2 2 0 0 1-2 1.8h-7A2 2 0 0 1 6.5 19Z"/><path d="M5 8h14"/><circle cx="15" cy="3" r="1.6"/></svg>`,
      cards:  `<svg ${p}><rect x="4" y="4" width="12" height="16" rx="2"/><path d="M16 7h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2"/></svg>`,
      wheel:  `<svg ${p}><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>`,
      dice:   `<svg ${p}><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>`,
      swipe:  `<svg ${p}><rect x="6" y="4" width="12" height="16" rx="2.5"/><path d="m2 12 2.5-2.5M2 12l2.5 2.5M22 12l-2.5-2.5M22 12l-2.5 2.5"/></svg>`,
      flame:  `<svg ${p}><path d="M12 2s4 4.2 4 8a4 4 0 0 1-8 0c0-1.4.6-2.8 1.5-4C8 7 6 10 6 13a6 6 0 0 0 12 0c0-5-6-11-6-11Z"/></svg>`,
      bomb:   `<svg ${p}><circle cx="11" cy="13" r="7"/><path d="M15.8 8.2 18 6M19 3v2M21 5h-2M17 3l1 1"/></svg>`,
      target: `<svg ${p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>`,
      bolt:   `<svg ${p}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      clock:  `<svg ${p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
      play:   `<svg ${p}><polygon points="6 4 20 12 6 20 6 4" fill="currentColor"/></svg>`,
      grid:   `<svg ${p}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
      rule:   `<svg ${p}><path d="M6 4h12v16H6z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>`,
      trophy: `<svg ${p}><path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0Z"/><path d="M12 16v4M8 20h8"/></svg>`,
      sound:  `<svg ${p}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>`,
      mute:   `<svg ${p}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
      back:   `<svg ${p}><path d="m15 18-6-6 6-6"/></svg>`,
      awake:  `<svg ${p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/></svg>`,
      mask:   `<svg ${p}><path d="M3 7c0 6 3 11 9 11s9-5 9-11c-3 1-6 1-9 1s-6 0-9-1Z"/><circle cx="9" cy="11.5" r="1.2" fill="currentColor"/><circle cx="15" cy="11.5" r="1.2" fill="currentColor"/></svg>`,
      dial:   `<svg ${p}><path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.5" fill="currentColor"/></svg>`,
      spark:  `<svg ${p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/></svg>`
    };
    return map[name] || map.play;
  }

  return { sfx, vib, burst, icon, initFx };
})();
