/* =====================================================================
   PING — 12 Playable Drinking Games with Real 60fps Physics Animations
   ===================================================================== */

window.PING_GAMES = (() => {
  const D = () => window.PING_DATA;
  const E = () => window.PING_ENGINE;
  const A = () => window.PING_APP;

  let activeCleanup = () => {};
  const setCleanup = fn => { activeCleanup(); activeCleanup = fn || (() => {}); };
  const stopAll = () => { activeCleanup(); activeCleanup = () => {}; };

  const shuffle = arr => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const makeDeck = () => {
    const d = [];
    for (const s of D().SUITS) for (const r of D().RANKS) d.push({ s, r });
    return shuffle(d);
  };
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const sizeCanvas = (canvas) => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  };

  /* Persistent non-repeating shuffle bags saved in localStorage */
  const BAG_KEY = "ping_bags_v7";
  function loadBags() {
    try { return JSON.parse(localStorage.getItem(BAG_KEY) || "{}"); } catch { return {}; }
  }
  function saveBags(bags) {
    try { localStorage.setItem(BAG_KEY, JSON.stringify(bags)); } catch {}
  }
  function drawFromBag(name, list) {
    const bags = loadBags();
    const key = `${name}:${list.length}`;
    if (!Array.isArray(bags[key]) || bags[key].length === 0) {
      bags[key] = shuffle(list.map((_, i) => i));
    }
    const idx = bags[key].pop();
    saveBags(bags);
    return { item: list[idx], left: bags[key].length };
  }
  function bagLeft(name, list) {
    const bags = loadBags();
    const key = `${name}:${list.length}`;
    return Array.isArray(bags[key]) ? bags[key].length : list.length;
  }

  /* ------------------------------------------------------------------
     0. DO OR DRINK — Flagship game with 160 hard, cheeky dares + timer
  ------------------------------------------------------------------ */
  function mountDoOrDrink(stage) {
    let pack = A().state.dodPack || "all";
    let current = null;
    let remaining = 0;
    let streak = 0;
    let timerRaf = null;
    let timerRunning = false;
    let targetName = "someone";

    const getList = () => pack === "all"
      ? D().DO_OR_DRINK
      : D().DO_OR_DRINK.filter(x => x.pack === pack);

    const diffColor = (d) => d === "UNHINGED" ? "#f72585" : d === "BRUTAL" ? "#ff4d6d" : "#ffb703";

    const pickTarget = (curPlayerId) => {
      const others = A().state.players.filter(p => p.id !== curPlayerId);
      if (!others.length) return "the person across from you";
      return others[Math.floor(Math.random() * others.length)].name;
    };

    const pullNext = () => {
      const res = drawFromBag(`dod_${pack}`, getList());
      current = res.item;
      remaining = res.left;
      targetName = pickTarget(A().currentPlayer().id);
    };

    const nextDare = () => {
      if (timerRaf) { cancelAnimationFrame(timerRaf); timerRaf = null; }
      timerRunning = false;
      pullNext();
      render();
    };

    const formatDareText = (d) => d.text.replaceAll("{target}", targetName);

    const stopTimer = () => {
      if (timerRaf) { cancelAnimationFrame(timerRaf); timerRaf = null; }
      timerRunning = false;
    };

    const render = () => {
      if (!current) pullNext();
      const p = A().currentPlayer();
      const dc = diffColor(current.diff);
      const sips = A().scaledSips(current.sips);
      const isChaos = A().state.intensity === "chaos" && current.diff === "UNHINGED";
      const penaltyLabel = isChaos ? `Drink ${sips} or Shot` : `Drink ${sips}`;

      const packPills = D().DOD_PACKS.map(pk => `
        <button class="pack-pill ${pack === pk.id ? "active" : ""}" style="--pc:${pk.color};" data-dod-pack="${pk.id}">${esc(pk.label)}</button>
      `).join("");

      const timerBlock = current.sec ? `
        <div class="dod-timer-bar">
          <button id="dod-tbtn" class="btn btn-sm btn-color" style="--btn-bg:${dc};--btn-ink:#000;min-width:74px;">Start ${current.sec}s</button>
          <div class="dod-timer-track"><div id="dod-tfill" class="dod-timer-fill" style="background:${dc};width:100%;"></div></div>
          <span id="dod-tval" class="mono" style="font-size:14px;font-weight:800;min-width:36px;text-align:right;">${current.sec}s</span>
        </div>
      ` : "";

      stage.innerHTML = `
        <div class="pack-strip">${packPills}</div>

        <div class="dod-spotlight">
          <div class="row" style="gap:9px;flex-wrap:nowrap;min-width:0;">
            <span class="chip-dot" style="background:${p.color};width:12px;height:12px;"></span>
            <div style="min-width:0;">
              <div style="font-size:15px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.name)}'s Turn</div>
              <div style="font-size:11.5px;color:var(--ink-dim);">${p.dares || 0} dares done · ${p.drinks} sips</div>
            </div>
          </div>
          ${streak > 0 ? `<span class="mono" style="font-size:11.5px;font-weight:800;color:#00e5a0;padding:4px 9px;border-radius:999px;background:rgba(0,229,160,0.14);border:1px solid rgba(0,229,160,0.35);">${streak} streak</span>` : `<span class="mono" style="font-size:11.5px;color:var(--ink-faint);">${remaining} left</span>`}
        </div>

        <div class="dod-card-scene">
          <div class="dod-card" id="dod-card" style="--dc:${dc};">
            <div class="dod-badges">
              <span class="diff-badge">${esc(current.diff)} · ${esc(current.pack)}</span>
              <span class="penalty-badge mono">${esc(penaltyLabel)}</span>
            </div>

            <div class="dod-text">${esc(formatDareText(current))}</div>

            ${timerBlock}
          </div>
        </div>

        <div class="stack" style="gap:9px;">
          <div class="dod-actions">
            <button id="dod-drink" class="btn btn-danger" style="min-height:52px;font-size:15px;">${esc(penaltyLabel)}</button>
            <button id="dod-did" class="btn btn-color" style="min-height:52px;font-size:15px;--btn-bg:#00e5a0;--btn-ink:#000;">✓ Did It!</button>
          </div>
          <div class="dod-sub-actions">
            <button id="dod-pass" class="btn btn-sm" style="flex:1;">Chicken Out (+${sips + 1} sips)</button>
            <button id="dod-reroll" class="btn btn-sm" style="flex:1;">New Dare (Drink 1)</button>
          </div>
        </div>
      `;

      // Pack filter
      stage.querySelectorAll("[data-dod-pack]").forEach(btn => {
        btn.onclick = () => {
          pack = btn.getAttribute("data-dod-pack");
          A().state.dodPack = pack;
          E().sfx.tap();
          nextDare();
        };
      });

      // Built-in dare countdown timer
      const tbtn = document.getElementById("dod-tbtn");
      if (tbtn && current.sec) {
        tbtn.onclick = () => {
          if (timerRunning) { stopTimer(); tbtn.textContent = `Resume`; return; }
          timerRunning = true;
          const totalMs = current.sec * 1000;
          const start = performance.now();
          let lastBeep = -1;
          tbtn.textContent = "Running";
          E().sfx.go();
          const tick = () => {
            if (!timerRunning) return;
            const rem = Math.max(0, totalMs - (performance.now() - start));
            const fill = document.getElementById("dod-tfill");
            const val = document.getElementById("dod-tval");
            if (fill) fill.style.width = `${(rem / totalMs) * 100}%`;
            if (val) val.textContent = `${(rem / 1000).toFixed(rem < 5000 ? 1 : 0)}s`;
            const ws = Math.ceil(rem / 1000);
            if (ws <= 3 && ws > 0 && ws !== lastBeep) { lastBeep = ws; E().sfx.tick(960); }
            if (rem <= 0) {
              timerRunning = false;
              tbtn.textContent = "DONE!";
              E().sfx.win();
              E().burst(window.innerWidth / 2, window.innerHeight * 0.55, [dc, "#00e5a0", "#fff"], 30, 250);
              return;
            }
            timerRaf = requestAnimationFrame(tick);
          };
          timerRaf = requestAnimationFrame(tick);
        };
      }

      const cardEl = document.getElementById("dod-card");
      const advance = (exitCls, delay = 280) => {
        stopTimer();
        if (cardEl) cardEl.classList.add(exitCls);
        setTimeout(() => { A().nextTurn(); nextDare(); }, delay);
      };

      document.getElementById("dod-did").onclick = () => {
        streak += 1;
        A().addDareWin(p.id);
        E().sfx.win();
        E().burst(window.innerWidth / 2, window.innerHeight * 0.52, ["#00e5a0", dc, "#ffb703", "#fff"], 40, 310);
        advance("exit-good");
      };

      document.getElementById("dod-drink").onclick = () => {
        streak = 0;
        A().addDrinks(p.id, sips, `Do or Drink (${current.diff})`);
        E().sfx.drink();
        advance("exit-bad");
      };

      document.getElementById("dod-pass").onclick = () => {
        streak = 0;
        A().addDrinks(p.id, sips + 1, "Chickened out!");
        E().sfx.drink();
        advance("exit-bad");
      };

      document.getElementById("dod-reroll").onclick = () => {
        stopTimer();
        A().addDrinks(p.id, 1, "Dare reroll");
        E().sfx.flip();
        pullNext();
        render();
      };
    };

    pullNext();
    render();
    setCleanup(stopTimer);
  }

  /* ------------------------------------------------------------------
     1. SPIN THE BOTTLE — Viscous + Coulomb angular friction physics
  ------------------------------------------------------------------ */
  function mountBottle(stage) {
    const players = A().state.players;
    let angle = -Math.PI / 2;
    let omega = 0;
    let spinning = false;
    let winnerIdx = -1;
    let highlightPulse = 0;
    let lastT = performance.now();
    let raf = null;
    let dragging = false;
    let lastDragAngle = 0;
    let dragSamples = [];
    let promptText = "Flick the bottle directly or hit Spin!";

    stage.innerHTML = `
      <div class="canvas-box" style="aspect-ratio:1/1;max-height:390px;margin:0 auto;">
        <canvas id="bottle-cv"></canvas>
      </div>
      <div class="result-strip" id="bottle-res">
        <div class="result-big" id="bottle-big">Ready to spin</div>
        <div class="result-sub" id="bottle-sub">${esc(promptText)}</div>
      </div>
      <div class="row">
        <button id="bottle-spin" class="btn btn-color" style="flex:1;--btn-bg:#ff4d6d;--btn-ink:#000;">Flick Hard</button>
        <button id="bottle-log" class="btn hidden">+ Log Drinks</button>
      </div>
    `;

    const cv = document.getElementById("bottle-cv");
    let { ctx, w, h } = sizeCanvas(cv);
    const onResize = () => { ({ ctx, w, h } = sizeCanvas(cv)); };
    window.addEventListener("resize", onResize);

    const playerPos = (i) => {
      const a = (i / players.length) * Math.PI * 2 - Math.PI / 2;
      const rad = Math.min(w, h) * 0.40;
      return { x: w / 2 + Math.cos(a) * rad, y: h / 2 + Math.sin(a) * rad, a };
    };

    const drawBottle = (cx, cy, ang, len) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);

      // Soft contact shadow offset downward in world space
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.translate(4, 7);
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.roundRect(-len * 0.48, -19, len * 0.62, 38, 12);
      ctx.fill();
      ctx.restore();

      // Bottle glass body (points RIGHT along +X = neck direction!)
      const grad = ctx.createLinearGradient(0, -22, 0, 22);
      grad.addColorStop(0, "#1d8c65");
      grad.addColorStop(0.32, "#35d497");
      grad.addColorStop(0.6, "#105c43");
      grad.addColorStop(1, "#093326");

      ctx.fillStyle = grad;
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      // Base -> shoulder -> neck -> lip -> back around
      ctx.moveTo(-len * 0.48, -18);
      ctx.lineTo(len * 0.04, -18);
      ctx.bezierCurveTo(len * 0.16, -18, len * 0.22, -8.5, len * 0.34, -8.5);
      ctx.lineTo(len * 0.50, -7.5);
      ctx.lineTo(len * 0.52, -9.5);
      ctx.lineTo(len * 0.55, -9.5);
      ctx.lineTo(len * 0.55, 9.5);
      ctx.lineTo(len * 0.52, 9.5);
      ctx.lineTo(len * 0.50, 7.5);
      ctx.lineTo(len * 0.34, 8.5);
      ctx.bezierCurveTo(len * 0.22, 8.5, len * 0.16, 18, len * 0.04, 18);
      ctx.lineTo(-len * 0.48, 18);
      ctx.quadraticCurveTo(-len * 0.52, 18, -len * 0.52, 11);
      ctx.lineTo(-len * 0.52, -11);
      ctx.quadraticCurveTo(-len * 0.52, -18, -len * 0.48, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold foil cap at neck pointer
      ctx.fillStyle = "#ffb703";
      ctx.fillRect(len * 0.46, -8.2, len * 0.085, 16.4);
      // Specular glass highlight
      ctx.fillStyle = "rgba(255,255,255,0.38)";
      ctx.beginPath();
      ctx.roundRect(-len * 0.40, -12, len * 0.42, 4.5, 3);
      ctx.fill();
      // Label band
      ctx.fillStyle = "#0e1017";
      ctx.fillRect(-len * 0.28, -16, len * 0.20, 32);
      ctx.fillStyle = "#ff4d6d";
      ctx.fillRect(-len * 0.26, -2.5, len * 0.16, 5);
      ctx.restore();
    };

    const draw = (now) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      if (spinning && !dragging) {
        angle += omega * dt;
        // Realistic viscous + dry table friction
        omega *= Math.pow(0.46, dt);
        const coulomb = 2.0 * dt;
        if (Math.abs(omega) <= coulomb) omega = 0;
        else omega -= Math.sign(omega) * coulomb;

        if (Math.abs(omega) < 0.08) {
          omega = 0;
          spinning = false;
          // Exact closest player to bottle NECK vector (angle mod 2pi)
          const norm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          let best = 0, bestDiff = Infinity;
          for (let i = 0; i < players.length; i++) {
            const pa = (((i / players.length) * Math.PI * 2 - Math.PI / 2) + Math.PI * 2) % (Math.PI * 2);
            let d = Math.abs(norm - pa);
            if (d > Math.PI) d = Math.PI * 2 - d;
            if (d < bestDiff) { bestDiff = d; best = i; }
          }
          winnerIdx = best;
          highlightPulse = 1;
          const p = players[winnerIdx];
          const prompt = drawFromBag("bottle", D().BOTTLE_PROMPTS).item;
          document.getElementById("bottle-big").textContent = `→ ${p.name}!`;
          document.getElementById("bottle-big").style.color = p.color;
          document.getElementById("bottle-sub").textContent = prompt;
          const logBtn = document.getElementById("bottle-log");
          logBtn.classList.remove("hidden");
          logBtn.onclick = () => {
            const s = A().scaledSips(2);
            A().addDrinks(p.id, s, "Spin the Bottle");
            E().sfx.drink();
            logBtn.classList.add("hidden");
          };
          const pos = playerPos(winnerIdx);
          const rect = cv.getBoundingClientRect();
          E().burst(rect.left + pos.x, rect.top + pos.y, [p.color, "#ffffff", "#ffb703"], 28, 220);
          E().sfx.win();
        }
      }

      if (highlightPulse > 0) highlightPulse = Math.max(0, highlightPulse - dt * 1.4);

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const ringR = Math.min(w, h) * 0.40;

      // Subtle OLED table ring markings
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, ringR * 0.68, 0, Math.PI * 2); ctx.stroke();

      // Player avatars around circle
      for (let i = 0; i < players.length; i++) {
        const p = players[i];
        const pos = playerPos(i);
        const isWin = i === winnerIdx && !spinning;
        if (isWin) {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = 0.35 + highlightPulse * 0.5;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(pos.x, pos.y, 26 + (1 - highlightPulse) * 8, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = isWin ? p.color : "#181820";
        ctx.strokeStyle = isWin ? "#ffffff" : p.color;
        ctx.lineWidth = isWin ? 2.5 : 2;
        ctx.beginPath(); ctx.arc(pos.x, pos.y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.fillStyle = isWin ? "#000000" : "#ffffff";
        ctx.font = "800 10px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.name.slice(0, 6), pos.x, pos.y);
      }

      drawBottle(cx, cy, angle, Math.min(w, h) * 0.50);
      raf = requestAnimationFrame(draw);
    };

    const launch = (vel) => {
      omega = vel;
      spinning = true;
      winnerIdx = -1;
      document.getElementById("bottle-log").classList.add("hidden");
      document.getElementById("bottle-big").textContent = "Spinning…";
      document.getElementById("bottle-big").style.color = "#fff";
      document.getElementById("bottle-sub").textContent = "Wait for the neck to stop pointing.";
      E().sfx.tap();
    };

    // Real pointer swipe-to-flick physics on the bottle
    const ptrAngle = (e) => {
      const r = cv.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    };
    cv.onpointerdown = (e) => {
      dragging = true; spinning = false; omega = 0; dragSamples = [];
      lastDragAngle = ptrAngle(e);
      cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = (e) => {
      if (!dragging) return;
      const a = ptrAngle(e);
      let d = a - lastDragAngle;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      angle += d;
      lastDragAngle = a;
      dragSamples.push({ d, t: performance.now() });
      if (dragSamples.length > 6) dragSamples.shift();
    };
    cv.onpointerup = () => {
      if (!dragging) return;
      dragging = false;
      if (dragSamples.length >= 2) {
        const dt = (dragSamples[dragSamples.length - 1].t - dragSamples[0].t) / 1000;
        const sum = dragSamples.reduce((s, x) => s + x.d, 0);
        const v = dt > 0.01 ? sum / dt : 0;
        if (Math.abs(v) > 2.2) { launch(Math.max(-28, Math.min(28, v * 1.45))); return; }
      }
      launch((Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 10));
    };
    document.getElementById("bottle-spin").onclick = () => launch((Math.random() > 0.5 ? 1 : -1) * (15 + Math.random() * 12));

    raf = requestAnimationFrame(draw);
    setCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); });
  }

  /* ------------------------------------------------------------------
     2. KINGS CUP — 52-card ring + Canvas liquid sloshing cup physics
  ------------------------------------------------------------------ */
  function mountKings(stage) {
    const deck = makeDeck();
    let kingsCount = 0;
    let fill = 0.06, targetFill = 0.06, sloshVel = 0, sloshAngle = 0, wavePhase = 0;
    let splashes = [];
    let raf = null;
    let lastT = performance.now();

    stage.innerHTML = `
      <div class="row-between">
        <span class="section-label" style="color:#ffb703;">Kings: <span id="k-count" class="mono">0/4</span></span>
        <span class="section-label">Left: <span id="k-left" class="mono">52</span></span>
      </div>
      <div class="kings-ring-wrap" id="k-ring">
        <canvas class="kings-cup-canvas" id="k-cup"></canvas>
      </div>
      <div class="result-strip" id="k-res">
        <div class="result-big" id="k-big">Pick any card from the ring</div>
        <div class="result-sub" id="k-sub">Every King pours into the cup. 4th King drinks it all!</div>
      </div>
      <div class="row">
        <button id="k-reset" class="btn btn-sm" style="flex:1;">New Ring</button>
        <button id="k-rule" class="btn btn-sm btn-color" style="flex:1;--btn-bg:#ffb703;--btn-ink:#000;">+ Save Rule</button>
      </div>
    `;

    const ringEl = document.getElementById("k-ring");
    const cupCv = document.getElementById("k-cup");
    const { ctx, w, h } = sizeCanvas(cupCv);
    const radius = ringEl.clientWidth * 0.43;

    // Place 52 overlapping cards around the circle
    deck.forEach((card, i) => {
      const a = (i / 52) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      const btn = document.createElement("button");
      btn.className = "ring-card";
      btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((a * 180) / Math.PI + 90).toFixed(1)}deg)`;
      btn.setAttribute("aria-label", `Draw card ${i + 1}`);
      btn.onclick = () => drawCard(card, btn);
      ringEl.appendChild(btn);
    });

    const drawCard = (card, btn) => {
      if (btn.classList.contains("drawn")) return;
      btn.classList.add("drawn");
      E().sfx.flip();
      const left = ringEl.querySelectorAll(".ring-card:not(.drawn)").length;
      document.getElementById("k-left").textContent = String(left);

      const rule = D().KINGS_RULES[card.r.v];
      let sub = rule.sub;
      let bigColor = card.s.red ? "#ff4d6d" : "#ffb703";

      if (card.r.v === 13) {
        kingsCount += 1;
        document.getElementById("k-count").textContent = `${kingsCount}/4`;
        targetFill = Math.min(0.92, 0.06 + kingsCount * 0.215);
        sloshVel += (Math.random() > 0.5 ? 1 : -1) * 9;
        for (let i = 0; i < 16; i++) {
          splashes.push({ x: w / 2 + (Math.random() - 0.5) * 34, y: h * (0.85 - targetFill * 0.65), vx: (Math.random() - 0.5) * 110, vy: -80 - Math.random() * 110, age: 0 });
        }
        E().sfx.splash();
        if (kingsCount === 4) {
          bigColor = "#ff4d6d";
          sub = "4TH KING! Pour it in and DRINK THE ENTIRE CUP!";
          E().burst(window.innerWidth / 2, window.innerHeight / 2, ["#ffb703", "#ff4d6d", "#f72585", "#fff"], 52, 340);
          E().sfx.boom();
        }
      } else if (card.r.v === 1 || card.r.v === 14) {
        sloshVel += 4;
      }

      document.getElementById("k-big").textContent = `${card.r.l}${card.s.sym} · ${rule.title}`;
      document.getElementById("k-big").style.color = bigColor;
      document.getElementById("k-sub").textContent = sub;
      A().nextTurn();
    };

    // Real damped harmonic liquid sloshing simulation inside cup
    const renderCup = (now) => {
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;
      wavePhase += dt * 4.2;
      fill += (targetFill - fill) * Math.min(1, dt * 4.2);
      // Spring + damping on liquid tilt
      const spring = -28 * sloshAngle - 3.2 * sloshVel;
      sloshVel += spring * dt;
      sloshAngle += sloshVel * dt;

      ctx.clearRect(0, 0, w, h);
      const topY = 18, botY = h - 14, cupH = botY - topY;
      const topW = 46, botW = 30, cx = w / 2;

      const cupPath = () => {
        ctx.beginPath();
        ctx.moveTo(cx - topW, topY);
        ctx.lineTo(cx + topW, topY);
        ctx.lineTo(cx + botW, botY);
        ctx.lineTo(cx - botW, botY);
        ctx.closePath();
      };

      // Liquid clipped inside cup trapezoid
      ctx.save();
      cupPath();
      ctx.clip();
      const lvlY = botY - cupH * fill;
      const lg = ctx.createLinearGradient(0, lvlY, 0, botY);
      lg.addColorStop(0, "#ffd166");
      lg.addColorStop(0.5, "#ff9f1c");
      lg.addColorStop(1, "#c85500");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(cx - topW - 8, botY + 6);
      for (let x = -topW - 6; x <= topW + 6; x += 4) {
        const wave = Math.sin(wavePhase + x * 0.1) * (1.8 + Math.abs(sloshVel) * 0.6) + x * sloshAngle * 0.18;
        ctx.lineTo(cx + x, lvlY + wave);
      }
      ctx.lineTo(cx + topW + 8, botY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Cup glass walls
      cupPath();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Top rim ellipse
      ctx.beginPath(); ctx.ellipse(cx, topY, topW, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fill(); ctx.stroke();

      // Splash droplets
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.age += dt;
        sp.vy += 460 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        if (sp.age > 0.7) { splashes.splice(i, 1); continue; }
        ctx.fillStyle = "#ffd166";
        ctx.globalAlpha = 1 - sp.age / 0.7;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(renderCup);
    };

    document.getElementById("k-reset").onclick = () => { E().sfx.tap(); mountKings(stage); };
    document.getElementById("k-rule").onclick = () => A().openRulesTab();
    raf = requestAnimationFrame(renderCup);
    setCleanup(() => cancelAnimationFrame(raf));
  }

  /* ------------------------------------------------------------------
     3. BEER PONG SHOT — Real ballistic trajectory + rim bounce + splash
  ------------------------------------------------------------------ */
  function mountPong(stage) {
    stage.innerHTML = `
      <div class="row-between">
        <span class="section-label" style="color:#00e5a0;">Cups Left: <span id="p-left" class="mono">6</span></span>
        <span class="section-label">Shooter: <span id="p-who" style="color:#fff;">${esc(A().currentPlayer().name)}</span></span>
      </div>
      <div class="canvas-box" style="height:360px;">
        <canvas id="pong-cv"></canvas>
      </div>
      <div class="result-strip">
        <div class="result-big" id="p-big">Pull back &amp; release to shoot</div>
        <div class="result-sub" id="p-sub">Sink a cup = give 3 sips · Miss = take 1 sip!</div>
      </div>
      <button id="p-reset" class="btn btn-sm">Re-rack 6 Cups</button>
    `;

    const cv = document.getElementById("pong-cv");
    let { ctx, w, h } = sizeCanvas(cv);
    const onResize = () => { ({ ctx, w, h } = sizeCanvas(cv)); layoutCups(); };
    window.addEventListener("resize", onResize);

    const G = 880;
    let cups = [];
    let ball = null;
    let dragging = false, dragStart = null, dragCur = null;
    let droplets = [], ripples = [];
    let lastT = performance.now(), raf = null;

    const shooterOrigin = () => ({ x: w / 2, y: h - 42 });

    const layoutCups = () => {
      const topY = 92;
      const rows = [3, 2, 1];
      const spacingX = Math.min(68, w * 0.175);
      const spacingY = 34;
      const oldSunk = cups.map(c => c.sunk);
      cups = [];
      let idx = 0;
      rows.forEach((n, r) => {
        for (let c = 0; c < n; c++) {
          cups.push({
            x: w / 2 + (c - (n - 1) / 2) * spacingX,
            y: topY + r * spacingY,
            rx: 22 - r * 0.8,
            ry: 9.5,
            sunk: oldSunk[idx++] || false,
            shake: 0
          });
        }
      });
    };
    layoutCups();

    const drawCup = (c) => {
      const bottomY = c.y + 42;
      const sx = c.shake > 0 ? Math.sin(c.shake * 55) * c.shake * 5 : 0;
      ctx.save();
      ctx.translate(sx, 0);
      ctx.globalAlpha = c.sunk ? 0.2 : 1;
      // Red party cup body
      const cg = ctx.createLinearGradient(c.x - c.rx, 0, c.x + c.rx, 0);
      cg.addColorStop(0, "#8f132c");
      cg.addColorStop(0.35, "#ff3b61");
      cg.addColorStop(1, "#7c0f24");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(c.x - c.rx, c.y);
      ctx.lineTo(c.x + c.rx, c.y);
      ctx.lineTo(c.x + c.rx * 0.72, bottomY);
      ctx.lineTo(c.x - c.rx * 0.72, bottomY);
      ctx.closePath();
      ctx.fill();
      // White top rim + liquid
      ctx.beginPath(); ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = c.sunk ? "#121216" : "#d98218";
      ctx.fill();
      ctx.strokeStyle = "#f4f5f8";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    };

    const getVelFromDrag = () => {
      if (!dragStart || !dragCur) return { vx: 0, vy: 0 };
      const dx = dragStart.x - dragCur.x;
      const dy = dragStart.y - dragCur.y;
      return {
        vx: Math.max(-420, Math.min(420, dx * 4.4)),
        vy: Math.max(-860, Math.min(-260, dy * 6.2))
      };
    };

    const resetBall = () => {
      ball = null;
      document.getElementById("p-who").textContent = A().currentPlayer().name;
    };

    const finishShot = (hitCup) => {
      const shooter = A().currentPlayer();
      if (hitCup) {
        const left = cups.filter(c => !c.sunk).length;
        document.getElementById("p-left").textContent = String(left);
        const sips = A().scaledSips(3);
        document.getElementById("p-big").textContent = left === 0 ? "RACK CLEARED!" : "SPLASH! Give 3 sips!";
        document.getElementById("p-big").style.color = "#00e5a0";
        document.getElementById("p-sub").textContent = `${shooter.name} sank it! Pick who drinks ${sips}.`;
        if (left === 0) {
          E().burst(window.innerWidth / 2, window.innerHeight * 0.45, ["#00e5a0", "#ffb703", "#ff4d6d", "#00bbf9"], 55, 360);
          E().sfx.win();
        }
      } else {
        document.getElementById("p-big").textContent = "Brick! Take 1 sip";
        document.getElementById("p-big").style.color = "#ff4d6d";
        document.getElementById("p-sub").textContent = `${shooter.name} missed — pass the phone.`;
        A().addDrinks(shooter.id, 1, "Beer Pong miss");
        E().sfx.drink();
        A().nextTurn();
      }
      setTimeout(resetBall, 260);
    };

    const step = (now) => {
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;
      ctx.clearRect(0, 0, w, h);

      // Perspective table trapezoid
      const tGrad = ctx.createLinearGradient(0, 60, 0, h);
      tGrad.addColorStop(0, "#0b1a16");
      tGrad.addColorStop(1, "#050709");
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, 58); ctx.lineTo(w * 0.86, 58);
      ctx.lineTo(w * 0.99, h); ctx.lineTo(w * 0.01, h);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(0,229,160,0.2)"; ctx.lineWidth = 1.5; ctx.stroke();

      // Update cup shake decay + draw back-to-front
      cups.forEach(c => {
        if (c.shake > 0) c.shake = Math.max(0, c.shake - dt * 2.5);
        drawCup(c);
      });

      // Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]; rp.age += dt;
        if (rp.age > 0.55) { ripples.splice(i, 1); continue; }
        const k = rp.age / 0.55;
        ctx.strokeStyle = `rgba(0,229,160,${(1 - k) * 0.85})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.rx + k * 28, rp.ry + k * 14, 0, 0, Math.PI * 2); ctx.stroke();
      }

      // Live parabolic trajectory preview & pull-back line while aiming
      const orig = shooterOrigin();
      if (dragging && !ball) {
        const { vx, vy } = getVelFromDrag();
        // Slingshot band
        ctx.strokeStyle = "rgba(0,229,160,0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(orig.x, orig.y);
        ctx.lineTo(orig.x - (dragStart.x - dragCur.x) * 0.5, orig.y - (dragStart.y - dragCur.y) * 0.5);
        ctx.stroke();
        for (let i = 1; i <= 14; i++) {
          const t = i * 0.055;
          const px = orig.x + vx * t;
          const py = orig.y + vy * t + 0.5 * G * t * t;
          ctx.fillStyle = `rgba(0,229,160,${0.85 - i * 0.05})`;
          ctx.beginPath(); ctx.arc(px, py, Math.max(2, 5.5 - i * 0.25), 0, Math.PI * 2); ctx.fill();
        }
      }

      // Ball physics & collision detection
      if (ball) {
        ball.vy += G * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.r = Math.max(9.5, 15 - (1 - ball.y / h) * 5.2);

        // Only collide with cup opening when ball is descending past apex
        if (ball.vy > 0 && ball.age > 0.16) {
          for (const c of cups) {
            if (c.sunk) continue;
            const dx = ball.x - c.x;
            const dy = (ball.y - c.y) / (c.ry / c.rx);
            const dist = Math.hypot(dx, dy);
            if (dist < c.rx - 2 && Math.abs(ball.y - c.y) < 16) {
              // SINK!
              c.sunk = true; c.shake = 1;
              ripples.push({ x: c.x, y: c.y, rx: c.rx, ry: c.ry, age: 0 });
              for (let k = 0; k < 20; k++) {
                droplets.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 180, vy: -90 - Math.random() * 160, age: 0 });
              }
              E().sfx.splash();
              finishShot(true);
              break;
            } else if (dist < c.rx + ball.r * 0.55 && !ball.bounced && Math.abs(ball.y - c.y) < 14) {
              // Rim bounce restitution!
              ball.bounced = true;
              c.shake = 0.8;
              const nx = dx / Math.max(1, dist);
              ball.vx = nx * 165 + ball.vx * -0.25;
              ball.vy = -Math.abs(ball.vy) * 0.62;
              E().sfx.bounce();
            }
          }
        }
        if (ball) {
          ball.age += dt;
          if (ball.y > h + 40 || ball.x < -40 || ball.x > w + 40 || ball.age > 2.2) {
            finishShot(false);
          } else {
            // Draw ping-pong ball with shadow
            ctx.fillStyle = "rgba(0,0,0,0.45)";
            ctx.beginPath(); ctx.ellipse(ball.x + 2, Math.min(h - 10, ball.y + 22), ball.r * 0.75, ball.r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
            const bg = ctx.createRadialGradient(ball.x - 4, ball.y - 4, 2, ball.x, ball.y, ball.r);
            bg.addColorStop(0, "#ffffff");
            bg.addColorStop(1, "#ff9f1c");
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else {
        // Ready ball at origin
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(orig.x, orig.y, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(0,229,160,0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(orig.x, orig.y, 21, 0, Math.PI * 2); ctx.stroke();
      }

      // Splash droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const dp = droplets[i]; dp.age += dt;
        dp.vy += 580 * dt; dp.x += dp.vx * dt; dp.y += dp.vy * dt;
        if (dp.age > 0.65) { droplets.splice(i, 1); continue; }
        ctx.fillStyle = "#ffd166"; ctx.globalAlpha = 1 - dp.age / 0.65;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(step);
    };

    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.onpointerdown = (e) => { if (ball) return; dragging = true; dragStart = pt(e); dragCur = dragStart; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (!dragging) return; dragCur = pt(e); };
    cv.onpointerup = () => {
      if (!dragging) return;
      dragging = false;
      const { vx, vy } = getVelFromDrag();
      const orig = shooterOrigin();
      if (Math.hypot(vx, vy) > 120) {
        ball = { x: orig.x, y: orig.y, vx, vy, r: 15, age: 0, bounced: false };
        E().sfx.tap();
      }
      dragStart = dragCur = null;
    };

    document.getElementById("p-reset").onclick = () => { cups.forEach(c => c.sunk = false); document.getElementById("p-left").textContent = "6"; E().sfx.tap(); };
    raf = requestAnimationFrame(step);
    setCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); });
  }

  /* ------------------------------------------------------------------
     4. RIDE THE BUS — 4-Stage 3D Card Gauntlet
  ------------------------------------------------------------------ */
  function mountBus(stage) {
    let deck = makeDeck();
    let stepIdx = 0; // 0: red/black, 1: hi/lo, 2: in/out, 3: suit
    let hand = [null, null, null, null];
    const titles = ["Stage 1 · Red or Black", "Stage 2 · Higher or Lower", "Stage 3 · Inside or Outside", "Stage 4 · Guess the Suit"];

    const drawStage = () => {
      const p = A().currentPlayer();
      const slots = [0, 1, 2, 3].map(i => {
        const c = hand[i];
        return `<div class="bus-slot ${c ? `filled ${c.s.red ? "red" : ""}` : (i === stepIdx ? "active" : "")}">${c ? `<div>${c.r.l}</div><div style="font-size:20px;">${c.s.sym}</div>` : `<span class="stage-n">${i + 1}</span>`}</div>`;
      }).join("");

      const activeCard = hand[stepIdx] || { s: { sym: "?", red: false }, r: { l: "?" } };
      let controls = "";
      if (stepIdx === 0) controls = `<div class="row" style="width:100%;"><button class="btn btn-color" style="flex:1;--btn-bg:#ff4d6d;--btn-ink:#fff;" data-bg="red">♥ ♦ Red</button><button class="btn" style="flex:1;" data-bg="black">♠ ♣ Black</button></div>`;
      else if (stepIdx === 1) controls = `<div class="row" style="width:100%;"><button class="btn" style="flex:1;" data-bg="low">↓ Lower</button><button class="btn btn-color" style="flex:1;--btn-bg:#00bbf9;--btn-ink:#000;" data-bg="high">↑ Higher</button></div>`;
      else if (stepIdx === 2) controls = `<div class="row" style="width:100%;"><button class="btn btn-color" style="flex:1;--btn-bg:#00e5a0;--btn-ink:#000;" data-bg="in">Inside</button><button class="btn" style="flex:1;" data-bg="out">Outside</button></div>`;
      else if (stepIdx === 3) controls = `<div class="row" style="width:100%;"><button class="btn" style="flex:1;" data-bg="spades">♠</button><button class="btn btn-color" style="flex:1;--btn-bg:#ff4d6d;--btn-ink:#fff;" data-bg="hearts">♥</button><button class="btn btn-color" style="flex:1;--btn-bg:#ff4d6d;--btn-ink:#fff;" data-bg="diamonds">♦</button><button class="btn" style="flex:1;" data-bg="clubs">♣</button></div>`;

      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:#00bbf9;">${titles[Math.min(3, stepIdx)]}</span>
          <span class="section-label">Rider: <span style="color:#fff;">${esc(p.name)}</span></span>
        </div>
        <div class="bus-slots">${slots}</div>
        <div class="card-3d-wrap" style="margin:auto 0;">
          <div class="card-3d" id="bus-card">
            <div class="card-face card-back"><div class="card-back-emblem">?</div></div>
            <div class="card-face card-front ${activeCard.s.red ? "red" : ""}" id="bus-front">
              <div class="card-corner mono"><span>${activeCard.r.l}</span><span>${activeCard.s.sym}</span></div>
              <div class="card-center-suit">${activeCard.s.sym}</div>
              <div class="card-corner btm mono"><span>${activeCard.r.l}</span><span>${activeCard.s.sym}</span></div>
            </div>
          </div>
        </div>
        <div class="result-strip" id="bus-res">
          <div class="result-big" id="bus-big">Miss = drink stage number (${stepIdx + 1})</div>
          <div class="result-sub" id="bus-sub">Clear all 4 cards to escape the bus!</div>
        </div>
        <div id="bus-ctrl">${controls}</div>
      `;

      stage.querySelectorAll("[data-bg]").forEach(btn => {
        btn.onclick = () => {
          const g = btn.getAttribute("data-bg");
          if (deck.length < 2) deck = makeDeck();
          const card = deck.pop();
          const prev1 = hand[0], prev2 = hand[1];
          let win = false;
          if (stepIdx === 0) win = (g === "red" && card.s.red) || (g === "black" && !card.s.red);
          else if (stepIdx === 1) win = (g === "high" && card.r.v > prev1.r.v) || (g === "low" && card.r.v < prev1.r.v);
          else if (stepIdx === 2) {
            const lo = Math.min(prev1.r.v, prev2.r.v), hi = Math.max(prev1.r.v, prev2.r.v);
            win = (g === "in" && card.r.v > lo && card.r.v < hi) || (g === "out" && (card.r.v < lo || card.r.v > hi));
          } else if (stepIdx === 3) win = card.s.id === g;

          // Update front face then flip smoothly with 3D CSS spring
          const front = document.getElementById("bus-front");
          front.className = `card-face card-front ${card.s.red ? "red" : ""}`;
          front.innerHTML = `<div class="card-corner mono"><span>${card.r.l}</span><span>${card.s.sym}</span></div><div class="card-center-suit">${card.s.sym}</div><div class="card-corner btm mono"><span>${card.r.l}</span><span>${card.s.sym}</span></div>`;
          document.getElementById("bus-card").classList.add("flipped");
          document.getElementById("bus-ctrl").innerHTML = "";
          E().sfx.flip();

          setTimeout(() => {
            if (win) {
              hand[stepIdx] = card;
              E().sfx.win();
              if (stepIdx === 3) {
                document.getElementById("bus-big").textContent = `${p.name} ESCAPED THE BUS!`;
                document.getElementById("bus-big").style.color = "#00e5a0";
                document.getElementById("bus-sub").textContent = "Hand out 5 sips to anyone!";
                E().burst(window.innerWidth / 2, window.innerHeight * 0.45, ["#00bbf9", "#00e5a0", "#ffb703", "#fff"], 46, 320);
                A().nextTurn();
                document.getElementById("bus-ctrl").innerHTML = `<button class="btn btn-color btn-block" style="--btn-bg:#00bbf9;--btn-ink:#000;" id="bus-restart">Next Rider</button>`;
                document.getElementById("bus-restart").onclick = () => { stepIdx = 0; hand = [null, null, null, null]; drawStage(); };
              } else {
                stepIdx += 1;
                drawStage();
              }
            } else {
              const drinks = stepIdx + 1;
              A().addDrinks(p.id, drinks, `Ride the Bus (Stage ${drinks})`);
              E().sfx.drink();
              document.getElementById("bus-res").classList.add("anim-shake");
              document.getElementById("bus-big").textContent = `${card.r.l}${card.s.sym} — Drink ${drinks}!`;
              document.getElementById("bus-big").style.color = "#ff4d6d";
              document.getElementById("bus-sub").textContent = `Back to Stage 1 for ${p.name}!`;
              document.getElementById("bus-ctrl").innerHTML = `<button class="btn btn-white btn-block" id="bus-restart">Start Over (Stage 1)</button>`;
              document.getElementById("bus-restart").onclick = () => { stepIdx = 0; hand = [null, null, null, null]; drawStage(); };
            }
          }, 560);
        };
      });
    };
    drawStage();
  }

  /* ------------------------------------------------------------------
     5. DRINK WHEEL — Spring-hinged peg flapper + direct swipe spin
  ------------------------------------------------------------------ */
  function mountWheel(stage) {
    const slices = D().WHEEL_SLICES;
    const n = slices.length;
    const seg = (Math.PI * 2) / n;
    let rot = 0, omega = 0, spinning = false;
    let flapAng = 0, flapVel = 0;
    let lastPeg = 0, lastT = performance.now(), raf = null;

    stage.innerHTML = `
      <div class="canvas-box" style="aspect-ratio:1/1;max-height:360px;margin:0 auto;">
        <canvas id="wheel-cv"></canvas>
      </div>
      <div class="result-strip">
        <div class="result-big" id="w-big">Spin the wheel!</div>
        <div class="result-sub" id="w-sub">Drag &amp; flick the wheel or tap Spin.</div>
      </div>
      <div class="row">
        <button id="w-spin" class="btn btn-color" style="flex:1;--btn-bg:#b5f23d;--btn-ink:#000;">Spin Hard</button>
        <button id="w-log" class="btn hidden">+ Log</button>
      </div>
    `;

    const cv = document.getElementById("wheel-cv");
    let { ctx, w, h } = sizeCanvas(cv);
    const onResize = () => { ({ ctx, w, h } = sizeCanvas(cv)); };
    window.addEventListener("resize", onResize);

    const draw = (now) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      if (spinning) {
        rot += omega * dt;
        omega *= Math.pow(0.55, dt);
        omega -= Math.sign(omega) * 1.45 * dt;

        // Trigger top flapper physically whenever a divider peg passes -PI/2
        const pegIdx = Math.floor((rot + Math.PI / 2) / seg);
        if (pegIdx !== lastPeg) {
          lastPeg = pegIdx;
          flapVel = -Math.min(18, Math.max(6, Math.abs(omega) * 1.9)) * Math.sign(omega || 1);
          E().sfx.peg(Math.abs(omega));
        }

        if (Math.abs(omega) < 0.08) {
          omega = 0; spinning = false;
          // Which slice sits directly beneath top pointer (-PI/2)?
          const localA = ((-Math.PI / 2 - rot) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const idx = Math.floor(localA / seg) % n;
          const sl = slices[idx];
          const p = A().currentPlayer();
          document.getElementById("w-big").textContent = sl.label;
          document.getElementById("w-big").style.color = sl.color;
          document.getElementById("w-sub").textContent = `${p.name}: ${sl.text}`;
          const rect = cv.getBoundingClientRect();
          E().burst(rect.left + w / 2, rect.top + 30, [sl.color, "#ffffff"], 26, 220);
          E().sfx.win();
          const logBtn = document.getElementById("w-log");
          if (sl.sips > 0 && sl.type !== "give") {
            logBtn.classList.remove("hidden");
            logBtn.textContent = sl.type === "all" ? `All +${sl.sips}` : `${p.name} +${sl.sips}`;
            logBtn.onclick = () => {
              if (sl.type === "all") A().state.players.forEach(x => A().addDrinks(x.id, sl.sips, sl.label));
              else A().addDrinks(p.id, sl.sips, sl.label);
              logBtn.classList.add("hidden");
              A().nextTurn();
            };
          } else { logBtn.classList.add("hidden"); }
        }
      }

      // Flapper harmonic spring physics
      flapVel += (-180 * flapAng - 16 * flapVel) * dt;
      flapAng += flapVel * dt;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + 12, r = Math.min(w, h) * 0.39;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      for (let i = 0; i < n; i++) {
        const a0 = i * seg, a1 = (i + 1) * seg, mid = (a0 + a1) / 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, a0, a1); ctx.closePath();
        ctx.fillStyle = slices[i].color;
        ctx.fill();
        ctx.strokeStyle = "#000000"; ctx.lineWidth = 2.5; ctx.stroke();

        // Label
        ctx.save();
        ctx.rotate(mid);
        ctx.fillStyle = "#000000";
        ctx.font = "900 12px -apple-system, sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(slices[i].label, r - 15, 0);
        ctx.restore();

        // Rim peg (inset cleanly inside rim)
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.arc(Math.cos(a0) * (r - 4), Math.sin(a0) * (r - 4), 3.3, 0, Math.PI * 2); ctx.fill();
      }
      // Hub
      ctx.fillStyle = "#0c0c10";
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Spring-hinged rubber flapper ticker at top
      ctx.save();
      ctx.translate(cx, cy - r - 6);
      ctx.rotate(flapAng);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff4d6d";
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    const startSpin = () => {
      omega = (Math.random() > 0.2 ? 1 : -1) * (13 + Math.random() * 11);
      spinning = true;
      document.getElementById("w-log").classList.add("hidden");
      document.getElementById("w-big").textContent = "Spinning…";
      document.getElementById("w-big").style.color = "#fff";
      E().sfx.tap();
    };
    document.getElementById("w-spin").onclick = startSpin;
    cv.onpointerdown = () => { if (!spinning) startSpin(); };

    raf = requestAnimationFrame(draw);
    setCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); });
  }

  /* ------------------------------------------------------------------
     6. HIGH ROLLER DICE — Rigid-body wall bounce & elastic die-to-die
  ------------------------------------------------------------------ */
  function mountDice(stage) {
    stage.innerHTML = `
      <div class="row-between">
        <span class="section-label" style="color:#ff6d00;">High Roller · 7-11-Doubles</span>
        <span class="section-label">Roller: <span id="dc-who" style="color:#fff;">${esc(A().currentPlayer().name)}</span></span>
      </div>
      <div class="canvas-box" style="height:280px;">
        <canvas id="dice-cv"></canvas>
      </div>
      <div class="result-strip">
        <div class="result-big" id="dc-big">Roll or shake your phone!</div>
        <div class="result-sub" id="dc-sub">7 = Give 3 · Doubles = Give total · 1-1 = Shot/Finish · 3 or 5 = Drink 2</div>
      </div>
      <button id="dc-roll" class="btn btn-color btn-block" style="--btn-bg:#ff6d00;--btn-ink:#000;">Shake &amp; Roll Dice</button>
    `;

    const cv = document.getElementById("dice-cv");
    let { ctx, w, h } = sizeCanvas(cv);
    const onResize = () => { ({ ctx, w, h } = sizeCanvas(cv)); };
    window.addEventListener("resize", onResize);

    const S = 58, R = S * 0.56;
    const dice = [
      { x: w * 0.36, y: h * 0.5, vx: 0, vy: 0, a: 0.15, va: 0, face: 4, swapT: 0 },
      { x: w * 0.64, y: h * 0.5, vx: 0, vy: 0, a: -0.2, va: 0, face: 3, swapT: 0 }
    ];
    let rolling = false, lastT = performance.now(), raf = null;

    const pipCoords = {
      1: [[0, 0]],
      2: [[-0.5, -0.5], [0.5, 0.5]],
      3: [[-0.5, -0.5], [0, 0], [0.5, 0.5]],
      4: [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]],
      5: [[-0.5, -0.5], [0.5, -0.5], [0, 0], [-0.5, 0.5], [0.5, 0.5]],
      6: [[-0.5, -0.55], [0.5, -0.55], [-0.5, 0], [0.5, 0], [-0.5, 0.55], [0.5, 0.55]]
    };

    const drawDie = (d) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.a);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath(); ctx.roundRect(-S / 2 + 5, -S / 2 + 7, S, S, 12); ctx.fill();
      ctx.fillStyle = "#f7f8fb";
      ctx.strokeStyle = "#222530"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-S / 2, -S / 2, S, S, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = d.face === 1 ? "#ff4d6d" : "#11131a";
      for (const [px, py] of pipCoords[d.face]) {
        ctx.beginPath(); ctx.arc(px * S * 0.52, py * S * 0.52, 5.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    const scoreRoll = () => {
      const a = dice[0].face, b = dice[1].face, sum = a + b;
      const p = A().currentPlayer();
      let big = `Rolled ${sum} (${a} + ${b})`, sub = "Safe! Pass the dice.", col = "#fff";
      if (a === 1 && b === 1) { big = "SNAKE EYES! (1+1)"; sub = `${p.name} takes a shot or finishes their drink!`; col = "#ff4d6d"; A().addDrinks(p.id, 5, "Snake Eyes"); E().sfx.boom(); }
      else if (a === 6 && b === 6) { big = "BOXCARS! (12)"; sub = "EVERYONE drinks 2 sips!"; col = "#ffb703"; A().state.players.forEach(x => A().addDrinks(x.id, 2, "Boxcars")); E().sfx.win(); }
      else if (a === b) { big = `DOUBLES! (${a}+${b})`; sub = `${p.name} gives out ${sum} sips!`; col = "#00e5a0"; E().sfx.win(); }
      else if (sum === 7) { big = "LUCKY 7!"; sub = `${p.name} gives 3 sips to anyone!`; col = "#00bbf9"; E().sfx.win(); }
      else if (sum === 3 || sum === 5) { big = `${sum} — YOU DRINK 2!`; sub = `${p.name} takes 2 sips.`; col = "#ff4d6d"; A().addDrinks(p.id, 2, `Rolled ${sum}`); E().sfx.drink(); }
      document.getElementById("dc-big").textContent = big;
      document.getElementById("dc-big").style.color = col;
      document.getElementById("dc-sub").textContent = sub;
      A().nextTurn();
      document.getElementById("dc-who").textContent = A().currentPlayer().name;
    };

    const step = (now) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      if (rolling) {
        let maxSpd = 0;
        for (const d of dice) {
          d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt;
          d.vx *= Math.pow(0.18, dt); d.vy *= Math.pow(0.18, dt); d.va *= Math.pow(0.16, dt);
          if (d.x < R) { d.x = R; d.vx = Math.abs(d.vx) * 0.7; d.va += (Math.random() - 0.5) * 4; E().sfx.clack(); }
          if (d.x > w - R) { d.x = w - R; d.vx = -Math.abs(d.vx) * 0.7; d.va += (Math.random() - 0.5) * 4; E().sfx.clack(); }
          if (d.y < R) { d.y = R; d.vy = Math.abs(d.vy) * 0.7; E().sfx.clack(); }
          if (d.y > h - R) { d.y = h - R; d.vy = -Math.abs(d.vy) * 0.7; E().sfx.clack(); }
          const spd = Math.hypot(d.vx, d.vy);
          maxSpd = Math.max(maxSpd, spd);
          // Change face randomly while tumbling fast; lock face as die settles
          if (spd > 95) {
            d.swapT -= dt;
            if (d.swapT <= 0) { d.face = 1 + Math.floor(Math.random() * 6); d.swapT = 0.065; }
          }
        }
        // Die-to-die elastic impulse collision
        const dx = dice[1].x - dice[0].x, dy = dice[1].y - dice[0].y;
        const dist = Math.hypot(dx, dy), minDist = S * 1.06;
        if (dist < minDist && dist > 0.01) {
          const nx = dx / dist, ny = dy / dist, overlap = (minDist - dist) / 2;
          dice[0].x -= nx * overlap; dice[0].y -= ny * overlap;
          dice[1].x += nx * overlap; dice[1].y += ny * overlap;
          const rvx = dice[1].vx - dice[0].vx, rvy = dice[1].vy - dice[0].vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -1.75 * vn / 2;
            dice[0].vx -= imp * nx; dice[0].vy -= imp * ny;
            dice[1].vx += imp * nx; dice[1].vy += imp * ny;
            dice[0].va += 4; dice[1].va -= 4;
            E().sfx.clack();
          }
        }
        if (maxSpd < 12) {
          rolling = false;
          dice.forEach(d => { d.vx = d.vy = d.va = 0; });
          scoreRoll();
        }
      }

      ctx.clearRect(0, 0, w, h);
      dice.forEach(drawDie);
      raf = requestAnimationFrame(step);
    };

    const roll = () => {
      rolling = true;
      dice.forEach((d, i) => {
        const a = Math.random() * Math.PI * 2;
        const spd = 520 + Math.random() * 340;
        d.vx = Math.cos(a) * spd;
        d.vy = Math.sin(a) * spd;
        d.va = (i === 0 ? 1 : -1) * (10 + Math.random() * 14);
        d.swapT = 0.04;
      });
      E().sfx.clack();
      document.getElementById("dc-big").textContent = "Rolling…";
      document.getElementById("dc-big").style.color = "#fff";
    };

    document.getElementById("dc-roll").onclick = roll;
    cv.onpointerdown = roll;
    const onMotion = (e) => {
      if (rolling) return;
      const acc = e.accelerationIncludingGravity;
      if (acc && Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0) > 22) roll();
    };
    window.addEventListener("devicemotion", onMotion);

    raf = requestAnimationFrame(step);
    setCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); window.removeEventListener("devicemotion", onMotion); });
  }

  /* ------------------------------------------------------------------
     7 & 8. SWIPEABLE CARD DECKS (Never Have I Ever & Truth or Drink)
  ------------------------------------------------------------------ */
  function mountSwipeDeck(stage, config) {
    const items = config.items();
    let curDraw = drawFromBag(config.bagKey || config.title, items);
    let nxtDraw = drawFromBag(config.bagKey || config.title, items);
    let cur = curDraw.item;
    let nxt = nxtDraw.item;

    const renderDeck = () => {
      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:${config.color};">${esc(config.title)}</span>
          <span class="section-label mono">${curDraw.left + 1} left</span>
        </div>
        ${config.headerHtml ? config.headerHtml() : ""}
        <div class="swipe-arena">
          <div class="swipe-card behind" style="border-color:${config.color}44;">
            <span class="section-label" style="color:${config.color};">${esc(nxt.kind || config.badge)}</span>
            <div class="swipe-prompt">${esc(nxt.text)}</div>
            <span style="font-size:12px;color:var(--ink-faint);">Swipe or tap below</span>
          </div>
          <div class="swipe-card" id="top-swipe" style="border-color:${config.color};">
            <span class="swipe-stamp right" id="stamp-r">${esc(config.rightLabel)}</span>
            <span class="swipe-stamp left" id="stamp-l">${esc(config.leftLabel)}</span>
            <span class="section-label" style="color:${config.color};">${esc(cur.kind || config.badge)}</span>
            <div class="swipe-prompt">${esc(cur.text)}</div>
            <span style="font-size:12px;color:var(--ink-dim);">${esc(config.hint(cur))}</span>
          </div>
        </div>
        <div class="row">
          <button id="sw-left" class="btn" style="flex:1;">← ${esc(config.leftBtn)}</button>
          <button id="sw-right" class="btn btn-color" style="flex:1;--btn-bg:${config.color};--btn-ink:#000;">${esc(config.rightBtn)} →</button>
        </div>
        <div class="chips" style="justify-content:center;">
          <span style="font-size:11.5px;color:var(--ink-faint);width:100%;text-align:center;">Quick log +${A().scaledSips(cur.sips || 1)} sip(s):</span>
          ${A().state.players.map(p => `<button class="chip" style="cursor:pointer;" data-quickdrink="${p.id}"><span class="chip-dot" style="background:${p.color};"></span>${esc(p.name)}</button>`).join("")}
        </div>
      `;

      const card = document.getElementById("top-swipe");
      const sr = document.getElementById("stamp-r");
      const sl = document.getElementById("stamp-l");
      let startX = 0, startY = 0, dx = 0, dragging = false, axisLocked = null;

      const fling = (dir) => {
        card.style.transition = "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease";
        card.style.transform = `translate3d(${dir * 480}px, -24px, 0) rotate(${dir * 26}deg)`;
        card.style.opacity = "0";
        if (dir > 0) { E().sfx.drink(); } else { E().sfx.flip(); }
        setTimeout(() => {
          curDraw = nxtDraw;
          cur = nxt;
          nxtDraw = drawFromBag(config.bagKey || config.title, items);
          nxt = nxtDraw.item;
          A().nextTurn();
          renderDeck();
        }, 280);
      };

      card.onpointerdown = (e) => {
        dragging = true; axisLocked = null; startX = e.clientX; startY = e.clientY; dx = 0;
        card.style.transition = "none";
      };
      card.onpointermove = (e) => {
        if (!dragging) return;
        const moveX = e.clientX - startX;
        const moveY = e.clientY - startY;
        if (!axisLocked) {
          if (Math.abs(moveY) > 10 && Math.abs(moveY) > Math.abs(moveX)) { axisLocked = "y"; dragging = false; return; }
          if (Math.abs(moveX) > 10 && Math.abs(moveX) >= Math.abs(moveY)) { axisLocked = "x"; try { card.setPointerCapture(e.pointerId); } catch {} }
          else return;
        }
        if (axisLocked !== "x") return;
        dx = moveX;
        card.style.transform = `translate3d(${dx}px, ${Math.abs(dx) * 0.08}px, 0) rotate(${dx * 0.048}deg)`;
        sr.style.opacity = Math.min(1, Math.max(0, dx / 90));
        sl.style.opacity = Math.min(1, Math.max(0, -dx / 90));
      };
      card.onpointerup = () => {
        if (!dragging || axisLocked !== "x") { dragging = false; return; }
        dragging = false;
        if (dx > 85) fling(1);
        else if (dx < -85) fling(-1);
        else {
          card.style.transition = "transform 0.38s cubic-bezier(0.22, 1.4, 0.36, 1)";
          card.style.transform = "translate3d(0,0,0) rotate(0deg)";
          sr.style.opacity = 0; sl.style.opacity = 0;
        }
      };

      document.getElementById("sw-left").onclick = () => fling(-1);
      document.getElementById("sw-right").onclick = () => fling(1);
      stage.querySelectorAll("[data-quickdrink]").forEach(b => b.onclick = () => {
        const s = A().scaledSips(cur.sips || 1);
        A().addDrinks(b.getAttribute("data-quickdrink"), s, config.title);
        E().sfx.drink();
      });
    };

    renderDeck();
  }

  function mountNHIE(stage) {
    mountSwipeDeck(stage, {
      bagKey: `nhie_${A().state.intensity}`,
      title: "Never Have I Ever",
      badge: "Swipe Card",
      color: "#f72585",
      leftLabel: "NEVER",
      rightLabel: "DRANK!",
      leftBtn: "Never",
      rightBtn: "Drink!",
      hint: () => "Swipe right if anyone drank · Left to skip",
      items: () => {
        const lv = A().state.intensity;
        const list = lv === "chaos" ? [...D().NHIE_PROMPTS.chaos, ...D().NHIE_PROMPTS.party]
          : lv === "party" ? [...D().NHIE_PROMPTS.party, ...D().NHIE_PROMPTS.chill]
          : [...D().NHIE_PROMPTS.chill];
        return list.map(text => ({ text, sips: 1 }));
      }
    });
  }

  function mountTruth(stage) {
    mountSwipeDeck(stage, {
      bagKey: "truth_or_drink",
      title: "Truth or Drink",
      badge: "Card",
      color: "#4f6cff",
      leftLabel: "DID IT",
      rightLabel: "DRINK!",
      leftBtn: "Did It!",
      rightBtn: "Refused",
      hint: (c) => `Refuse? Take ${A().scaledSips(c.sips)} sips`,
      items: () => D().TRUTH_OR_DARE
    });
  }

  /* ------------------------------------------------------------------
     9. HOT POTATO BOMB — Sparking fuse + escalating shake + shockwave
  ------------------------------------------------------------------ */
  function mountBomb(stage) {
    let fuseLeft = 10, totalFuse = 10, running = false, exploded = false;
    let sparks = [], shockR = 0, raf = null, lastT = performance.now(), tickAcc = 0;
    let prompt = drawFromBag("bomb", D().BOMB_PROMPTS).item;

    stage.innerHTML = `
      <div class="row-between">
        <span class="section-label" style="color:#ff4d6d;">Pass Fast!</span>
        <span class="section-label" id="bm-state">Ready</span>
      </div>
      <div class="canvas-box" style="height:260px;">
        <canvas id="bomb-cv"></canvas>
      </div>
      <div class="result-strip">
        <div class="result-big" id="bm-big">${esc(prompt)}</div>
        <div class="result-sub" id="bm-sub">Say an answer, then pass the phone before it blows!</div>
      </div>
      <button id="bm-btn" class="btn btn-color btn-block" style="--btn-bg:#ff4d6d;--btn-ink:#000;">Light the Fuse</button>
    `;

    const cv = document.getElementById("bomb-cv");
    let { ctx, w, h } = sizeCanvas(cv);
    const onResize = () => { ({ ctx, w, h } = sizeCanvas(cv)); };
    window.addEventListener("resize", onResize);

    const draw = (now) => {
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2, cy = h / 2 + 16;
      const urgency = running ? Math.max(0, 1 - fuseLeft / totalFuse) : 0;

      if (running) {
        fuseLeft -= dt;
        tickAcc -= dt;
        if (tickAcc <= 0) {
          tickAcc = 0.65 - urgency * 0.52;
          E().sfx.tick(520 + urgency * 560);
          E().vib(12 + urgency * 25);
        }
        if (fuseLeft <= 0) {
          running = false; exploded = true; shockR = 10;
          E().sfx.boom();
          const rect = cv.getBoundingClientRect();
          E().burst(rect.left + cx, rect.top + cy, ["#ff4d6d", "#ffb703", "#ff6d00", "#ffffff"], 62, 390);
          document.getElementById("bm-state").textContent = "BOOM!";
          document.getElementById("bm-big").textContent = "BOOM! Drink 4 sips (or a shot)!";
          document.getElementById("bm-big").style.color = "#ff4d6d";
          document.getElementById("bm-sub").textContent = "Whoever is holding the phone takes the hit.";
          document.getElementById("bm-btn").textContent = "Play Again";
          document.getElementById("bm-btn").disabled = false;
        }
      }

      if (!exploded) {
        const shake = running ? Math.sin(now * (0.02 + urgency * 0.06)) * (1 + urgency * 9) : 0;
        const bx = cx + shake, by = cy + Math.cos(now * 0.04) * urgency * 4;
        const bRad = 52 + (running ? Math.sin(now * (0.015 + urgency * 0.05)) * (2 + urgency * 5) : 0);

        // Bomb fuse polyline (shrinks continuously toward cap)
        const frac = running ? Math.max(0, fuseLeft / totalFuse) : 1;
        const fEndX = bx + 26 + frac * 54;
        const fEndY = by - bRad - 22 + Math.sin(frac * 4) * 14;
        ctx.strokeStyle = "#b8892a"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(bx + 12, by - bRad + 2); ctx.quadraticCurveTo(bx + 26, by - bRad - 34, fEndX, fEndY); ctx.stroke();

        // Spark particles from burning tip
        if (running) {
          for (let i = 0; i < 3; i++) {
            sparks.push({ x: fEndX, y: fEndY, vx: (Math.random() - 0.5) * 150, vy: -80 - Math.random() * 140, life: 0.3 + Math.random() * 0.25, age: 0 });
          }
          ctx.fillStyle = "#fff5b8";
          ctx.beginPath(); ctx.arc(fEndX, fEndY, 7 + Math.random() * 4, 0, Math.PI * 2); ctx.fill();
        }

        // Bomb body
        const bg = ctx.createRadialGradient(bx - 16, by - 16, 8, bx, by, bRad);
        bg.addColorStop(0, urgency > 0.65 ? "#612028" : "#3a3f4d");
        bg.addColorStop(1, "#0d0e14");
        ctx.fillStyle = bg;
        ctx.strokeStyle = urgency > 0.6 ? "#ff4d6d" : "rgba(255,255,255,0.2)";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(bx, by, bRad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Cap
        ctx.fillStyle = "#2b2f3b"; ctx.fillRect(bx - 14, by - bRad - 10, 28, 16);
      } else {
        // Expanding shockwave ring
        shockR += dt * 480;
        const alpha = Math.max(0, 1 - shockR / 280);
        if (alpha > 0) {
          ctx.strokeStyle = `rgba(255,77,109,${alpha})`; ctx.lineWidth = 10 * alpha + 2;
          ctx.beginPath(); ctx.arc(cx, cy, shockR, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // Update sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.age += dt;
        if (s.age >= s.life) { sparks.splice(i, 1); continue; }
        s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.fillStyle = s.age < 0.12 ? "#ffffff" : "#ffb703";
        ctx.globalAlpha = 1 - s.age / s.life;
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(draw);
    };

    document.getElementById("bm-btn").onclick = () => {
      totalFuse = 7 + Math.random() * 14;
      fuseLeft = totalFuse; running = true; exploded = false; tickAcc = 0;
      prompt = drawFromBag("bomb", D().BOMB_PROMPTS).item;
      document.getElementById("bm-big").textContent = prompt;
      document.getElementById("bm-big").style.color = "#fff";
      document.getElementById("bm-sub").textContent = "Keep passing until it blows!";
      document.getElementById("bm-state").textContent = "LIVE!";
      document.getElementById("bm-btn").textContent = "PASS IT → (Next Prompt)";
      E().sfx.go();
    };

    raf = requestAnimationFrame(draw);
    setCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); });
  }

  /* ------------------------------------------------------------------
     10. WOULD YOU RATHER — Replaces Most Likely To (live split vote!)
  ------------------------------------------------------------------ */
  function mountWYR(stage) {
    let cur = drawFromBag("wyr", D().WYR_PROMPTS);
    let votesA = 0, votesB = 0, locked = false;

    const show = () => {
      const p = cur.item;
      const tot = votesA + votesB;
      const pctA = tot > 0 ? Math.round((votesA / tot) * 100) : 50;
      const pctB = 100 - pctA;
      const sips = A().scaledSips(2);
      const isTie = tot > 0 && votesA === votesB;

      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:#00bbf9;">Would You Rather</span>
          <span class="section-label mono">${cur.left} left</span>
        </div>
        <div class="stack" style="margin:auto 0;gap:10px;">
          <div style="border-radius:18px;border:1.5px solid #00bbf955;background:var(--s2);padding:16px;text-align:center;">
            <div class="section-label" style="color:#00bbf9;margin-bottom:6px;">Option A</div>
            <div style="font-size:18px;font-weight:800;line-height:1.25;">${esc(p.a)}</div>
            <div class="row" style="justify-content:center;margin-top:12px;">
              <button class="icon-btn" id="wyr-am" ${locked || votesA === 0 ? "disabled" : ""}>−</button>
              <span class="mono" style="font-size:22px;font-weight:900;min-width:30px;">${votesA}</span>
              <button class="icon-btn" id="wyr-ap" ${locked ? "disabled" : ""}>+</button>
            </div>
          </div>
          <div style="text-align:center;font-size:12px;font-weight:900;color:var(--ink-faint);letter-spacing:0.2em;">OR</div>
          <div style="border-radius:18px;border:1.5px solid #f7258555;background:var(--s2);padding:16px;text-align:center;">
            <div class="section-label" style="color:#f72585;margin-bottom:6px;">Option B</div>
            <div style="font-size:18px;font-weight:800;line-height:1.25;">${esc(p.b)}</div>
            <div class="row" style="justify-content:center;margin-top:12px;">
              <button class="icon-btn" id="wyr-bm" ${locked || votesB === 0 ? "disabled" : ""}>−</button>
              <span class="mono" style="font-size:22px;font-weight:900;min-width:30px;">${votesB}</span>
              <button class="icon-btn" id="wyr-bp" ${locked ? "disabled" : ""}>+</button>
            </div>
          </div>
        </div>
        ${locked ? `
          <div class="result-strip anim-in">
            <div class="row-between mono" style="font-size:12px;font-weight:800;">
              <span style="color:#00bbf9;">A · ${pctA}%</span>
              <span style="color:#f72585;">B · ${pctB}%</span>
            </div>
            <div style="height:12px;border-radius:999px;overflow:hidden;display:flex;background:rgba(255,255,255,0.1);">
              <div style="width:${pctA}%;background:#00bbf9;transition:width 0.45s cubic-bezier(.22,1,.36,1);"></div>
              <div style="width:${pctB}%;background:#f72585;transition:width 0.45s cubic-bezier(.22,1,.36,1);"></div>
            </div>
            <div class="result-big" style="color:${isTie ? "#ffb703" : "#00e5a0"};">
              ${isTie ? `TIE! Everyone takes ${sips} sips!` : `Minority (${votesA < votesB ? "A" : "B"}) takes ${sips} sips!`}
            </div>
          </div>
          <button id="wyr-next" class="btn btn-color btn-block" style="--btn-bg:#00bbf9;--btn-ink:#000;">Next Dilemma →</button>
        ` : `
          <div class="row">
            <button id="wyr-lock" class="btn btn-color" style="flex:1;--btn-bg:#00bbf9;--btn-ink:#000;" ${tot === 0 ? "disabled" : ""}>Reveal Split (${tot})</button>
            <button id="wyr-skip" class="btn">Skip</button>
          </div>
        `}
      `;

      const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
      bind("wyr-ap", () => { votesA += 1; E().sfx.tap(); show(); });
      bind("wyr-am", () => { votesA = Math.max(0, votesA - 1); E().sfx.tap(); show(); });
      bind("wyr-bp", () => { votesB += 1; E().sfx.tap(); show(); });
      bind("wyr-bm", () => { votesB = Math.max(0, votesB - 1); E().sfx.tap(); show(); });
      bind("wyr-lock", () => { locked = true; E().sfx.win(); show(); });
      bind("wyr-skip", () => { cur = drawFromBag("wyr", D().WYR_PROMPTS); votesA = votesB = 0; E().sfx.flip(); show(); });
      bind("wyr-next", () => { cur = drawFromBag("wyr", D().WYR_PROMPTS); votesA = votesB = 0; locked = false; E().sfx.flip(); show(); });
    };
    show();
  }

  /* ------------------------------------------------------------------
     11. IMPOSTOR — Hold-to-peek secret role pass-the-phone game
  ------------------------------------------------------------------ */
  function mountImpostor(stage) {
    let players = A().state.players;
    let topic = drawFromBag("impostor", D().IMPOSTOR_TOPICS).item;
    let impIdx = Math.floor(Math.random() * players.length);
    let passIdx = 0;
    let phase = "pass"; // "pass" | "discuss" | "reveal"
    let peeking = false;
    let remSec = 90;
    let timer = null;

    const reset = () => {
      if (timer) { clearInterval(timer); timer = null; }
      players = A().state.players;
      topic = drawFromBag("impostor", D().IMPOSTOR_TOPICS).item;
      impIdx = Math.floor(Math.random() * players.length);
      passIdx = 0; phase = "pass"; peeking = false; remSec = 90;
      show();
    };

    const show = () => {
      if (phase === "pass") {
        const pl = players[passIdx];
        const isImp = passIdx === impIdx;
        stage.innerHTML = `
          <div class="row-between">
            <span class="section-label" style="color:#ff6d00;">Impostor · Role Deal</span>
            <span class="section-label mono">${passIdx + 1}/${players.length}</span>
          </div>
          <div class="center" style="margin:auto 0;gap:14px;width:100%;">
            <div style="font-size:13px;color:var(--ink-dim);">Pass phone privately to:</div>
            <div style="font-size:28px;font-weight:900;color:${pl.color};">${esc(pl.name)}</div>
            <div id="imp-box" style="width:100%;max-width:340px;min-height:175px;border-radius:22px;border:2px solid ${peeking ? (isImp ? "#ff4d6d" : "#00e5a0") : "var(--line-strong)"};background:${peeking ? (isImp ? "rgba(255,77,109,0.16)" : "rgba(0,229,160,0.14)") : "var(--s2)"};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:18px;user-select:none;">
              ${peeking
                ? (isImp
                  ? `<div style="font-size:11px;font-weight:900;letter-spacing:0.15em;color:#ff4d6d;">YOU ARE THE</div><div style="font-size:30px;font-weight:900;color:#ff4d6d;">IMPOSTOR</div><div style="font-size:12.5px;color:var(--ink-dim);">Blend in — figure out the secret spot!</div>`
                  : `<div style="font-size:11px;font-weight:900;letter-spacing:0.15em;color:#00e5a0;">SECRET SPOT</div><div style="font-size:26px;font-weight:900;color:#fff;text-align:center;">${esc(topic)}</div><div style="font-size:12.5px;color:var(--ink-dim);">Ask subtle questions — catch the faker!</div>`)
                : `<div style="font-size:16px;font-weight:800;color:var(--ink-dim);">Tap &amp; hold below to peek</div>`}
            </div>
          </div>
          <div class="stack" style="gap:8px;">
            <button id="imp-peek" class="btn btn-white btn-block">${peeking ? "Release to hide" : "Hold to Peek Role"}</button>
            <button id="imp-next" class="btn btn-color btn-block" style="--btn-bg:#ff6d00;--btn-ink:#000;">${passIdx + 1 < players.length ? "Hide & Pass Next →" : "Start Questioning (90s)"}</button>
          </div>
        `;
        const pk = document.getElementById("imp-peek");
        pk.onpointerdown = e => { e.preventDefault(); peeking = true; E().sfx.flip(); show(); };
        pk.onpointerup = pk.onpointercancel = pk.onpointerleave = () => { if (peeking) { peeking = false; show(); } };
        document.getElementById("imp-next").onclick = () => {
          peeking = false;
          if (passIdx + 1 < players.length) { passIdx += 1; E().sfx.tap(); show(); }
          else {
            phase = "discuss"; E().sfx.go(); show();
            timer = setInterval(() => {
              remSec -= 1;
              const el = document.getElementById("imp-t");
              if (el) el.textContent = `${remSec}s`;
              if (remSec <= 0) { clearInterval(timer); timer = null; E().sfx.boom(); }
            }, 1000);
          }
        };
      } else if (phase === "discuss") {
        stage.innerHTML = `
          <div class="row-between">
            <span class="section-label" style="color:#ff6d00;">Find the Impostor!</span>
            <span class="mono" id="imp-t" style="font-size:16px;font-weight:900;color:#ffb703;">${remSec}s</span>
          </div>
          <div class="center" style="margin:auto 0;gap:14px;">
            <div style="font-size:24px;font-weight:900;line-height:1.25;">Go around asking subtle 1-line questions!</div>
            <div style="font-size:13.5px;color:var(--ink-dim);max-width:300px;line-height:1.45;">Caught Impostor takes 5 sips. Escape undetected? Everyone else takes 3!</div>
          </div>
          <button id="imp-rev" class="btn btn-color btn-block" style="--btn-bg:#ff4d6d;--btn-ink:#000;">Vote &amp; Reveal Impostor</button>
        `;
        document.getElementById("imp-rev").onclick = () => {
          if (timer) { clearInterval(timer); timer = null; }
          phase = "reveal"; E().sfx.boom();
          E().burst(window.innerWidth / 2, window.innerHeight * 0.45, ["#ff6d00", "#ff4d6d", "#ffb703", "#fff"], 40, 280);
          show();
        };
      } else {
        const imp = players[impIdx];
        stage.innerHTML = `
          <div class="row-between"><span class="section-label" style="color:#ff4d6d;">Case Closed</span></div>
          <div class="center" style="margin:auto 0;gap:12px;">
            <div style="font-size:12px;font-weight:800;letter-spacing:0.15em;color:var(--ink-dim);">THE IMPOSTOR WAS</div>
            <div style="font-size:34px;font-weight:900;color:${imp.color};">${esc(imp.name)}</div>
            <div class="result-strip" style="width:100%;max-width:320px;">
              <div class="result-sub">Secret spot was:</div>
              <div class="result-big" style="color:#00e5a0;">${esc(topic)}</div>
            </div>
          </div>
          <div class="row">
            <button id="imp-caught" class="btn btn-danger" style="flex:1;">Caught (+5)</button>
            <button id="imp-new" class="btn btn-color" style="flex:1;--btn-bg:#ff6d00;--btn-ink:#000;">New Round</button>
          </div>
        `;
        document.getElementById("imp-caught").onclick = () => { A().addDrinks(imp.id, 5, "Caught as Impostor"); E().sfx.drink(); reset(); };
        document.getElementById("imp-new").onclick = reset;
      }
    };
    show();
    setCleanup(() => { if (timer) clearInterval(timer); });
  }

  /* ------------------------------------------------------------------
     12. HOT-TAKE DIAL (Wavelength) — 60fps draggable semicircular needle
  ------------------------------------------------------------------ */
  function mountDial(stage) {
    let pair = drawFromBag("dial", D().DIAL_SPECTRUMS).item;
    let targetDeg = 20 + Math.random() * 140; // 0..180
    let needleDeg = 90;
    let targetNeedle = 90;
    let vel = 0;
    let phase = "clue"; // "clue" | "guess" | "reveal"
    let peek = false;
    let raf = null, lastT = performance.now();

    const drawUI = () => {
      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:#b5f23d;">Hot-Take Dial</span>
          <span class="section-label">${esc(A().currentPlayer().name)} gives clue</span>
        </div>
        <div class="canvas-box" style="height:220px;">
          <canvas id="dial-cv"></canvas>
        </div>
        <div class="row-between" style="padding:0 4px;font-weight:800;font-size:14px;">
          <span style="color:#00bbf9;">← ${esc(pair[0])}</span>
          <span style="color:#f72585;">${esc(pair[1])} →</span>
        </div>
        <div class="result-strip" id="dial-res">
          <div class="result-big" id="dial-big">${phase === "clue" ? "Clue-giver: peek target!" : phase === "guess" ? "Drag dial to guess!" : ""}</div>
          <div class="result-sub" id="dial-sub">${phase === "clue" ? "Give ONE word clue fitting the secret wedge." : phase === "guess" ? "Closer = give out more sips. Miss = drink 3!" : ""}</div>
        </div>
        ${phase === "clue"
          ? `<div class="row"><button id="dl-peek" class="btn" style="flex:1;">${peek ? "Hide Target" : "Peek Target"}</button><button id="dl-hide" class="btn btn-color" style="flex:1;--btn-bg:#b5f23d;--btn-ink:#000;">Ready to Guess</button></div>`
          : phase === "guess"
            ? `<button id="dl-rev" class="btn btn-color btn-block" style="--btn-bg:#b5f23d;--btn-ink:#000;">Lock In &amp; Reveal!</button>`
            : `<button id="dl-next" class="btn btn-color btn-block" style="--btn-bg:#b5f23d;--btn-ink:#000;">Next Spectrum →</button>`}
      `;

      const cv = document.getElementById("dial-cv");
      const { ctx, w, h } = sizeCanvas(cv);
      const cx = w / 2, cy = h - 22, r = Math.min(w * 0.44, h - 44);

      const draw = (now) => {
        const dt = Math.min(0.033, (now - lastT) / 1000);
        lastT = now;
        // Spring damped needle motion
        vel += (140 * (targetNeedle - needleDeg) - 18 * vel) * dt;
        needleDeg += vel * dt;

        ctx.clearRect(0, 0, w, h);

        // Background arc
        ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
        ctx.lineWidth = 28; ctx.strokeStyle = "#1b1d26"; ctx.stroke();

        // Gradient accent rim
        const grd = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
        grd.addColorStop(0, "#00bbf9");
        grd.addColorStop(0.5, "#b5f23d");
        grd.addColorStop(1, "#f72585");
        ctx.beginPath(); ctx.arc(cx, cy, r + 18, Math.PI, Math.PI * 2);
        ctx.lineWidth = 4; ctx.strokeStyle = grd; ctx.stroke();

        // Secret target wedge (visible during peek or reveal)
        if (peek || phase === "reveal") {
          const bands = [
            { half: 21, col: "rgba(255,183,3,0.45)" },
            { half: 12, col: "rgba(0,229,160,0.65)" },
            { half: 5,  col: "#b5f23d" }
          ];
          for (const b of bands) {
            const a0 = Math.PI + ((Math.max(0, targetDeg - b.half)) / 180) * Math.PI;
            const a1 = Math.PI + ((Math.min(180, targetDeg + b.half)) / 180) * Math.PI;
            ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1);
            ctx.lineWidth = 28; ctx.strokeStyle = b.col; ctx.stroke();
          }
        }

        // Needle pointer
        const rad = Math.PI + (needleDeg / 180) * Math.PI;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(rad) * (r + 8), cy + Math.sin(rad) * (r + 8));
        ctx.stroke();

        ctx.fillStyle = "#ff4d6d";
        ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();

        raf = requestAnimationFrame(draw);
      };

      const setFromPointer = (e) => {
        if (phase !== "guess") return;
        const rect = cv.getBoundingClientRect();
        const dx = (e.clientX - rect.left) - cx;
        const dy = (e.clientY - rect.top) - cy;
        let a = Math.atan2(dy, dx);
        if (a > 0) a = dx < 0 ? Math.PI : 0;
        else a = Math.max(-Math.PI, Math.min(0, a));
        const deg = Math.max(0, Math.min(180, ((a + Math.PI) / Math.PI) * 180));
        targetNeedle = deg;
      };
      let dragging = false;
      cv.onpointerdown = e => { dragging = true; setFromPointer(e); cv.setPointerCapture(e.pointerId); };
      cv.onpointermove = e => { if (dragging) setFromPointer(e); };
      cv.onpointerup = () => { dragging = false; };

      const pk = document.getElementById("dl-peek");
      if (pk) pk.onclick = () => { peek = !peek; E().sfx.flip(); pk.textContent = peek ? "Hide Target" : "Peek Target"; };
      const hd = document.getElementById("dl-hide");
      if (hd) hd.onclick = () => { peek = false; phase = "guess"; cancelAnimationFrame(raf); E().sfx.tap(); drawUI(); };
      const rv = document.getElementById("dl-rev");
      if (rv) rv.onclick = () => {
        phase = "reveal";
        const diff = Math.abs(targetNeedle - targetDeg);
        let msg = "MISS! Drink 3 sips!", col = "#ff4d6d", sub = `Missed by ${Math.round(diff)}°`;
        if (diff <= 5.5) { msg = "BULLSEYE! Give 5 sips!"; col = "#b5f23d"; sub = "Insane telepathy!"; E().burst(window.innerWidth / 2, window.innerHeight * 0.4, ["#b5f23d", "#00e5a0", "#fff"], 45, 320); E().sfx.win(); }
        else if (diff <= 13) { msg = "SO CLOSE! Give 3 sips!"; col = "#00e5a0"; sub = `Within ${Math.round(diff)}°!`; E().sfx.win(); }
        else if (diff <= 22) { msg = "SOLID! Give 1 sip."; col = "#ffb703"; sub = `Within ${Math.round(diff)}°`; E().sfx.tap(); }
        else { E().sfx.drink(); }
        cancelAnimationFrame(raf);
        drawUI();
        document.getElementById("dial-big").textContent = msg;
        document.getElementById("dial-big").style.color = col;
        document.getElementById("dial-sub").textContent = sub;
      };
      const nx = document.getElementById("dl-next");
      if (nx) nx.onclick = () => {
        pair = drawFromBag("dial", D().DIAL_SPECTRUMS).item;
        targetDeg = 20 + Math.random() * 140;
        needleDeg = targetNeedle = 90; vel = 0; phase = "clue"; peek = false;
        A().nextTurn(); cancelAnimationFrame(raf); drawUI();
      };

      lastT = performance.now();
      raf = requestAnimationFrame(draw);
    };
    drawUI();
    setCleanup(() => cancelAnimationFrame(raf));
  }

  /* ------------------------------------------------------------------
     13. FORBIDDEN WORD (Taboo Dash) — 45s ring timer + buzzer
  ------------------------------------------------------------------ */
  function mountTaboo(stage) {
    let score = 0, skips = 0, running = false, remMs = 45000, raf = null;
    let cur = drawFromBag("taboo", D().TABOO_CARDS).item;

    const show = (phase = "ready") => {
      const r = 46, circ = 2 * Math.PI * r;
      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:#ff4d6d;">Forbidden Word</span>
          <span class="mono" style="font-size:13px;font-weight:900;color:#00e5a0;">Score: ${score}</span>
        </div>
        ${phase === "play" ? `
          <div class="row-between" style="background:var(--s2);border:1px solid var(--line);border-radius:14px;padding:8px 14px;">
            <span class="section-label">${esc(A().currentPlayer().name)} describing</span>
            <span id="tb-sec" class="mono" style="font-size:20px;font-weight:900;color:#ffb703;">${(remMs / 1000).toFixed(0)}s</span>
          </div>
          <div class="dod-card" style="--dc:#ff4d6d;min-height:240px;text-align:center;">
            <div class="section-label" style="color:#ff4d6d;">GET TEAM TO SAY:</div>
            <div style="font-size:32px;font-weight:900;letter-spacing:-0.02em;color:#fff;">${esc(cur.word)}</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;">
              ${cur.ban.map(b => `<span style="padding:5px 10px;border-radius:8px;background:rgba(255,77,109,0.18);border:1px solid rgba(255,77,109,0.45);color:#ff8fa3;font-size:12px;font-weight:800;">✕ ${esc(b)}</span>`).join("")}
            </div>
          </div>
          <div class="row">
            <button id="tb-buzz" class="btn btn-danger" style="flex:1;min-height:50px;">BUZZ (+1 sip)</button>
            <button id="tb-got" class="btn btn-color" style="flex:1.3;min-height:50px;--btn-bg:#00e5a0;--btn-ink:#000;">✓ GOT IT!</button>
          </div>
        ` : phase === "done" ? `
          <div class="center" style="margin:auto 0;gap:12px;">
            <div class="section-label" style="color:#ffb703;">TIME UP!</div>
            <div style="font-size:48px;font-weight:900;color:#00e5a0;">${score}</div>
            <div class="result-sub">${score >= 4 ? "Crushed it — hand out 4 sips!" : "Under 4 words — drink 3 sips!"}</div>
          </div>
          <button id="tb-start" class="btn btn-color btn-block" style="--btn-bg:#ff4d6d;--btn-ink:#000;">Next Player →</button>
        ` : `
          <div class="center" style="margin:auto 0;gap:12px;">
            <div style="font-size:26px;font-weight:900;">45 Seconds on the Clock</div>
            <div class="result-sub" style="max-width:290px;">Make friends guess the bold word WITHOUT saying any of the 5 banned words!</div>
          </div>
          <button id="tb-start" class="btn btn-color btn-block" style="--btn-bg:#ff4d6d;--btn-ink:#000;">Start 45s Round</button>
        `}
      `;

      const st = document.getElementById("tb-start");
      if (st) st.onclick = () => {
        if (phase === "done") A().nextTurn();
        score = 0; skips = 0; remMs = 45000; running = true;
        cur = drawFromBag("taboo", D().TABOO_CARDS).item;
        const t0 = performance.now();
        E().sfx.go();
        show("play");
        const tick = () => {
          if (!running) return;
          remMs = Math.max(0, 45000 - (performance.now() - t0));
          const el = document.getElementById("tb-sec");
          if (el) { el.textContent = `${Math.ceil(remMs / 1000)}s`; if (remMs < 10000) el.style.color = "#ff4d6d"; }
          if (remMs <= 0) { running = false; E().sfx.boom(); show("done"); return; }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      const got = document.getElementById("tb-got");
      if (got) got.onclick = () => { score += 1; cur = drawFromBag("taboo", D().TABOO_CARDS).item; E().sfx.win(); show("play"); };
      const buz = document.getElementById("tb-buzz");
      if (buz) buz.onclick = () => { skips += 1; A().addDrinks(A().currentPlayer().id, 1, "Taboo buzz"); cur = drawFromBag("taboo", D().TABOO_CARDS).item; E().sfx.drink(); show("play"); };
    };
    show("ready");
    setCleanup(() => { running = false; cancelAnimationFrame(raf); });
  }

  /* ------------------------------------------------------------------
     14. SCRAMBLE DASH — 10-second word-glitch blitz
  ------------------------------------------------------------------ */
  function mountScramble(stage) {
    let cur = drawFromBag("scramble", D().SCRAMBLE_WORDS).item;
    let streak = 0, raf = null, running = false, revealed = false, hinted = false;

    const scrambleWord = (w) => {
      const a = w.split("");
      for (let t = 0; t < 6; t++) {
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        if (a.join("") !== w) break;
      }
      return a.join("");
    };
    let scrambled = scrambleWord(cur.w);

    const show = () => {
      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:#00e5a0;">Scramble Dash</span>
          <span class="mono" style="font-size:12.5px;font-weight:900;color:#ffb703;">Streak: ${streak}</span>
        </div>
        <div class="dod-card" style="--dc:#00e5a0;min-height:220px;text-align:center;">
          <div class="section-label" style="color:#00e5a0;">${hinted ? `HINT: ${esc(cur.hint)}` : "UNSCRAMBLE IN 10 SECONDS"}</div>
          <div class="mono" style="font-size:clamp(26px,7vw,36px);font-weight:900;letter-spacing:0.12em;color:#fff;word-break:break-all;">${esc(revealed ? cur.w : scrambled)}</div>
          <div class="dod-timer-track"><div id="sc-bar" class="dod-timer-fill" style="background:#00e5a0;width:${running ? 100 : 0}%;"></div></div>
        </div>
        ${running && !revealed ? `
          <div class="row">
            <button id="sc-hint" class="btn" style="flex:1;">Hint</button>
            <button id="sc-show" class="btn btn-color" style="flex:1.3;--btn-bg:#00e5a0;--btn-ink:#000;">Got It! Reveal</button>
          </div>
        ` : !revealed ? `
          <button id="sc-go" class="btn btn-color btn-block" style="--btn-bg:#00e5a0;--btn-ink:#000;">Start 10s Blitz</button>
        ` : `
          <div class="row">
            <button id="sc-miss" class="btn btn-danger" style="flex:1;">Missed (+2)</button>
            <button id="sc-win" class="btn btn-color" style="flex:1;--btn-bg:#00e5a0;--btn-ink:#000;">Nailed It!</button>
          </div>
        `}
      `;

      const go = document.getElementById("sc-go");
      if (go) go.onclick = () => {
        running = true; revealed = false; hinted = false;
        const t0 = performance.now(); E().sfx.go();
        show();
        const tick = () => {
          if (!running) return;
          const rem = Math.max(0, 10000 - (performance.now() - t0));
          const bar = document.getElementById("sc-bar");
          if (bar) { bar.style.width = `${(rem / 10000) * 100}%`; if (rem < 3000) bar.style.background = "#ff4d6d"; }
          if (rem <= 0) { running = false; revealed = true; E().sfx.boom(); show(); return; }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      const ht = document.getElementById("sc-hint"); if (ht) ht.onclick = () => { hinted = true; E().sfx.tap(); show(); };
      const sh = document.getElementById("sc-show"); if (sh) sh.onclick = () => { running = false; revealed = true; cancelAnimationFrame(raf); E().sfx.win(); show(); };
      const wn = document.getElementById("sc-win"); if (wn) wn.onclick = () => {
        streak += 1; E().sfx.win(); E().burst(window.innerWidth / 2, window.innerHeight * 0.5, ["#00e5a0", "#ffb703", "#fff"], 28, 260);
        cur = drawFromBag("scramble", D().SCRAMBLE_WORDS).item; scrambled = scrambleWord(cur.w); revealed = hinted = false; A().nextTurn(); show();
      };
      const ms = document.getElementById("sc-miss"); if (ms) ms.onclick = () => {
        streak = 0; A().addDrinks(A().currentPlayer().id, 2, "Scramble Dash miss"); E().sfx.drink();
        cur = drawFromBag("scramble", D().SCRAMBLE_WORDS).item; scrambled = scrambleWord(cur.w); revealed = hinted = false; A().nextTurn(); show();
      };
    };
    show();
    setCleanup(() => { running = false; cancelAnimationFrame(raf); });
  }

  /* ------------------------------------------------------------------
     15. TAP DUEL — 180° split-screen head-to-head race on one phone
  ------------------------------------------------------------------ */
  function mountDuel(stage) {
    const ps = shuffle(A().state.players);
    const p1 = ps[0], p2 = ps[1] || ps[0];
    let phase = "idle", goAt = 0, to = null;

    const renderDuel = (msg1 = "Tap Start", msg2 = "Tap Start", cls = "") => {
      stage.innerHTML = `
        <div class="duel-wrap">
          <button class="duel-pad top ${cls}" id="dl-p1">
            <span class="duel-name">${esc(p1.name)}</span>
            <span class="duel-meta">${esc(msg1)}</span>
          </button>
          <div class="row-between" style="padding:0 4px;">
            <span class="section-label" style="color:#00e5a0;">Face-to-face Tap Duel</span>
            <button id="dl-go" class="btn btn-sm btn-color" style="--btn-bg:#00e5a0;--btn-ink:#000;">${phase === "idle" ? "Start Round" : "Reset"}</button>
          </div>
          <button class="duel-pad ${cls}" id="dl-p2">
            <span class="duel-name">${esc(p2.name)}</span>
            <span class="duel-meta">${esc(msg2)}</span>
          </button>
        </div>
      `;
      document.getElementById("dl-go").onclick = () => {
        if (to) clearTimeout(to);
        phase = "waiting"; renderDuel("WAIT…", "WAIT…", "waiting");
        to = setTimeout(() => { phase = "go"; goAt = performance.now(); E().sfx.go(); renderDuel("TAP NOW!", "TAP NOW!", "go"); }, 1400 + Math.random() * 2600);
      };
      const tap = (who, other) => {
        if (phase === "waiting") {
          clearTimeout(to); phase = "idle";
          A().addDrinks(who.id, 3, "Duel false start");
          E().sfx.drink();
          renderDuel(`${who.name} JUMPED! (+3)`, `${who.name} JUMPED! (+3)`, "bad");
        } else if (phase === "go") {
          const ms = Math.round(performance.now() - goAt); phase = "idle";
          A().addDrinks(other.id, 2, `Lost duel (${ms}ms)`);
          E().sfx.win();
          E().burst(window.innerWidth / 2, window.innerHeight / 2, ["#00e5a0", "#ffb703", "#fff"], 36, 280);
          renderDuel(`${who.name} WINS (${ms}ms)!`, `${who.name} WINS (${ms}ms)! ${other.name} +2`, "");
        }
      };
      document.getElementById("dl-p1").onpointerdown = e => { e.preventDefault(); tap(p1, p2); };
      document.getElementById("dl-p2").onpointerdown = e => { e.preventDefault(); tap(p2, p1); };
    };
    renderDuel();
    setCleanup(() => { if (to) clearTimeout(to); });
  }

  /* ------------------------------------------------------------------
     16. 5-SECOND RULE — 60fps SVG ring countdown
  ------------------------------------------------------------------ */
  function mountFive(stage) {
    let prompt = drawFromBag("five", D().FIVE_SECOND_PROMPTS).item;
    let raf = null, running = false;

    const show = (stateName = "ready") => {
      const total = A().intensityObj().timerSec * 1000;
      const r = 56, circ = 2 * Math.PI * r;
      const p = A().currentPlayer();
      const sips = A().scaledSips(3);
      stage.innerHTML = `
        <div class="row-between">
          <span class="section-label" style="color:#ffb703;">5-Second Rule</span>
          <span class="section-label">${esc(p.name)}'s turn</span>
        </div>
        <div class="center" style="margin:auto 0;gap:16px;">
          <h2 style="margin:0;font-size:24px;font-weight:900;line-height:1.22;">${esc(prompt)}</h2>
          <div class="ring-timer">
            <svg viewBox="0 0 132 132">
              <circle cx="66" cy="66" r="${r}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="10"/>
              <circle id="f-arc" cx="66" cy="66" r="${r}" fill="none" stroke="#ffb703" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="0"/>
            </svg>
            <span class="val mono" id="f-val">${(total / 1000).toFixed(1)}</span>
          </div>
        </div>
        ${stateName === "ready"
          ? `<div class="row"><button id="f-start" class="btn btn-color" style="flex:1;--btn-bg:#ffb703;--btn-ink:#000;">Start Timer</button><button id="f-next" class="btn">New</button></div>`
          : `<div class="row"><button id="f-win" class="btn btn-color" style="flex:1;--btn-bg:#00e5a0;--btn-ink:#000;">Got 3! (Safe)</button><button id="f-fail" class="btn btn-danger" style="flex:1;">Failed (+${sips})</button></div>`}
      `;

      const st = document.getElementById("f-start");
      if (st) st.onclick = () => {
        show("run"); running = true; E().sfx.go();
        const t0 = performance.now(); let lastSec = -1;
        const tick = () => {
          if (!running) return;
          const rem = Math.max(0, total - (performance.now() - t0));
          const arc = document.getElementById("f-arc"), val = document.getElementById("f-val");
          if (arc) { arc.setAttribute("stroke-dashoffset", (circ * (1 - rem / total)).toFixed(1)); if (rem < 1800) arc.setAttribute("stroke", "#ff4d6d"); }
          if (val) val.textContent = (rem / 1000).toFixed(1);
          const ws = Math.ceil(rem / 1000);
          if (ws <= 2 && ws > 0 && ws !== lastSec) { lastSec = ws; E().sfx.tick(980); }
          if (rem <= 0) { running = false; E().sfx.boom(); return; }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      const nxt = document.getElementById("f-next");
      if (nxt) nxt.onclick = () => { prompt = drawFromBag("five", D().FIVE_SECOND_PROMPTS).item; show("ready"); };
      const wBtn = document.getElementById("f-win");
      if (wBtn) wBtn.onclick = () => { running = false; cancelAnimationFrame(raf); E().sfx.win(); E().burst(window.innerWidth / 2, window.innerHeight * 0.5, ["#00e5a0", "#ffb703", "#fff"], 28, 250); A().nextTurn(); prompt = drawFromBag("five", D().FIVE_SECOND_PROMPTS).item; show("ready"); };
      const fBtn = document.getElementById("f-fail");
      if (fBtn) fBtn.onclick = () => { running = false; cancelAnimationFrame(raf); A().addDrinks(p.id, sips, "5-Second Rule"); E().sfx.drink(); A().nextTurn(); prompt = drawFromBag("five", D().FIVE_SECOND_PROMPTS).item; show("ready"); };
    };

    show();
    setCleanup(() => { running = false; cancelAnimationFrame(raf); });
  }

  return {
    stopAll,
    mount(id, stage) {
      stopAll();
      const map = {
        dod: mountDoOrDrink, wyr: mountWYR, impostor: mountImpostor, dial: mountDial,
        taboo: mountTaboo, scramble: mountScramble,
        bottle: mountBottle, kings: mountKings, pong: mountPong, bus: mountBus,
        wheel: mountWheel, dice: mountDice, nhie: mountNHIE, truth: mountTruth,
        bomb: mountBomb, duel: mountDuel, five: mountFive
      };
      (map[id] || mountDoOrDrink)(stage);
    }
  };
})();
