/* =====================================================================
   PING — App Shell, Tabs, Players, Rules, Scoreboard & PWA Install
   ===================================================================== */

window.PING_APP = (() => {
  const D = () => window.PING_DATA;
  const E = () => window.PING_ENGINE;
  const G = () => window.PING_GAMES;

  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const uid = (p = "id") => `${p}_${Math.random().toString(36).slice(2, 8)}`;

  function load() {
    try { return JSON.parse(localStorage.getItem("ping_drinks_v3") || "null"); } catch { return null; }
  }
  function save() {
    try {
      localStorage.setItem("ping_drinks_v3", JSON.stringify({
        players: state.players,
        intensity: state.intensity,
        sound: state.sound,
        rules: state.rules
      }));
    } catch {}
  }

  const saved = load();
  const defaults = ["Alex", "Sam", "Jade", "Liam"].map((name, i) => ({
    id: uid("p"), name, color: window.PING_DATA.PLAYER_COLORS[i], drinks: 0, dares: 0
  }));

  const state = {
    tab: "play",         // "play" | "games" | "rules" | "score"
    activeGame: null,    // null | game.id
    dodPack: "all",
    players: (saved && Array.isArray(saved.players) && saved.players.length >= 2)
      ? saved.players.map(p => ({ ...p, dares: Number(p.dares) || 0, drinks: Number(p.drinks) || 0 }))
      : defaults,
    turnIdx: 0,
    intensity: (saved && window.PING_DATA.INTENSITY[saved.intensity]) ? saved.intensity : "party",
    sound: saved ? Boolean(saved.sound) : true,
    rules: (saved && Array.isArray(saved.rules)) ? saved.rules : [
      { id: uid("r"), text: "No saying the word 'drink' — sip 1 if you slip." },
      { id: uid("r"), text: "Little green man sits on your cup. Take him off before sipping!" }
    ],
    log: [],
    lastUndo: null,
    keepAwake: false,
    modal: null
  };

  let deferredPrompt = null;
  let wakeLock = null;
  let toastTimer = null;

  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; render(); });
  window.addEventListener("appinstalled", () => { deferredPrompt = null; toast("Ping installed on your home screen!"); render(); });

  if ("serviceWorker" in navigator) {
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js?v=6").then(reg => {
        try { reg.update(); } catch {}
      }).catch(() => {});
    });
  }

  function currentPlayer() {
    if (!state.players.length) return { id: "g", name: "Player", color: "#4f6cff", drinks: 0, dares: 0 };
    return state.players[state.turnIdx % state.players.length];
  }
  function nextTurn() {
    if (state.players.length) state.turnIdx = (state.turnIdx + 1) % state.players.length;
  }
  function intensityObj() { return D().INTENSITY[state.intensity] || D().INTENSITY.party; }
  function scaledSips(base = 2) {
    const m = intensityObj().mult;
    return Math.max(1, Math.min(intensityObj().maxSips, Math.round(base * m * 0.72)));
  }

  function addDrinks(playerId, amount, reason = "") {
    const p = state.players.find(x => x.id === playerId) || state.players[0];
    if (!p || amount <= 0) return p;
    p.drinks += amount;
    state.log.unshift({ text: `${p.name} +${amount}${reason ? ` (${reason})` : ""}` });
    if (state.log.length > 25) state.log.pop();
    state.lastUndo = { playerId: p.id, amount };
    save();
    toast(`${p.name} drank +${amount}!`, true);
    return p;
  }

  function addDareWin(playerId) {
    const p = state.players.find(x => x.id === playerId) || state.players[0];
    if (!p) return p;
    p.dares = (p.dares || 0) + 1;
    state.log.unshift({ text: `${p.name} crushed a dare! 🔥` });
    if (state.log.length > 25) state.log.pop();
    save();
    toast(`${p.name} pulled it off! (+1 dare)`);
    return p;
  }

  function undo() {
    if (!state.lastUndo) return;
    const p = state.players.find(x => x.id === state.lastUndo.playerId);
    if (p) p.drinks = Math.max(0, p.drinks - state.lastUndo.amount);
    state.lastUndo = null;
    save();
    toast("Undone.");
    if (state.tab === "score") render();
  }

  function toast(msg, canUndo = false) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    if (toastTimer) clearTimeout(toastTimer);
    root.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${canUndo ? `<button id="t-undo" class="btn-ghost" style="color:#00e5a0;padding:0;min-height:auto;font-weight:800;">Undo</button>` : ""}</div>`;
    const u = document.getElementById("t-undo");
    if (u) u.onclick = () => { undo(); root.innerHTML = ""; };
    toastTimer = setTimeout(() => { root.innerHTML = ""; }, 2800);
  }

  async function toggleAwake() {
    if (!("wakeLock" in navigator)) return toast("Stay-awake not supported here.");
    try {
      if (wakeLock) { await wakeLock.release(); wakeLock = null; state.keepAwake = false; toast("Auto-lock restored."); }
      else {
        wakeLock = await navigator.wakeLock.request("screen");
        state.keepAwake = true;
        wakeLock.addEventListener("release", () => { state.keepAwake = false; wakeLock = null; });
        toast("Screen will stay awake.");
      }
      render();
    } catch { toast("Couldn't keep screen awake."); }
  }

  function launchGame(id) {
    if (state.players.length < 2) return toast("Add at least 2 players first!");
    E().sfx.tap();
    state.activeGame = id;
    render();
    window.scrollTo(0, 0);
  }

  function closeGame() {
    G().stopAll();
    state.activeGame = null;
    E().sfx.tap();
    render();
    window.scrollTo(0, 0);
  }

  function openRulesTab() {
    G().stopAll();
    state.activeGame = null;
    state.tab = "rules";
    render();
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------
     RENDER
  ------------------------------------------------------------------ */
  function render() {
    const shell = document.getElementById("app");
    if (state.activeGame) {
      shell.className = "shell in-game";
      const g = D().GAMES.find(x => x.id === state.activeGame) || D().GAMES[0];
      shell.innerHTML = `
        <header class="game-top">
          <button id="gm-back" class="icon-btn" aria-label="Back">${E().icon("back", 20)}</button>
          <div class="game-pill" style="border-color:${g.color}55;">
            <span style="color:${g.color};display:flex;">${E().icon(g.icon, 15)}</span>
            <span>${esc(g.name)}</span>
          </div>
          <div class="row" style="gap:6px;">
            <button id="gm-awake" class="icon-btn ${state.keepAwake ? "active" : ""}" aria-label="Stay awake">${E().icon("awake", 17)}</button>
            <button id="gm-sound" class="icon-btn" aria-label="Sound">${E().icon(state.sound ? "sound" : "mute", 17)}</button>
          </div>
        </header>
        <main id="game-stage" class="game-stage anim-in"></main>
      `;
      document.getElementById("gm-back").onclick = closeGame;
      document.getElementById("gm-awake").onclick = toggleAwake;
      document.getElementById("gm-sound").onclick = () => { state.sound = !state.sound; save(); render(); };
      G().mount(state.activeGame, document.getElementById("game-stage"));
      return;
    }

    shell.className = "shell";
    let body = "";
    if (state.tab === "play") body = renderPlayTab();
    else if (state.tab === "games") body = renderGamesTab();
    else if (state.tab === "rules") body = renderRulesTab();
    else body = renderScoreTab();

    shell.innerHTML = `
      <header class="top-header">
        <div class="brand-mark">
          <img src="./icon-192.png" alt="Ping icon" class="brand-img" />
          <div>
            <h1 class="app-title">Ping</h1>
            <div class="app-sub">${state.players.length} players · ${esc(intensityObj().label)} · v6</div>
          </div>
        </div>
        <div class="row" style="gap:6px;">
          <button id="tb-awake" class="icon-btn ${state.keepAwake ? "active" : ""}" aria-label="Stay awake">${E().icon("awake", 17)}</button>
          <button id="tb-sound" class="icon-btn" aria-label="Sound">${E().icon(state.sound ? "sound" : "mute", 17)}</button>
        </div>
      </header>
      ${body}
      <nav class="bottom-nav" aria-label="Navigation">
        <div class="bottom-nav-inner">
          ${[
            ["play", "Play", "play"],
            ["games", "Games", "grid"],
            ["rules", "Rules", "rule"],
            ["score", "Score", "trophy"]
          ].map(([id, label, ico]) => `
            <button class="nav-tab ${state.tab === id ? "active" : ""}" data-tab="${id}">
              ${E().icon(ico, 20)}
              <span>${label}</span>
              <span class="nav-ind"></span>
            </button>
          `).join("")}
        </div>
      </nav>
    `;

    bindShell();
    renderModal();
  }

  function renderPlayTab() {
    const installHtml = !isStandalone() ? `
      <div class="install-card">
        <div style="font-size:12.5px;line-height:1.35;">
          <strong style="display:block;font-size:13px;">Install Ping on your phone</strong>
          <span style="color:var(--ink-dim);">Runs full-screen &amp; offline with this icon.</span>
        </div>
        <button id="inst-btn" class="btn btn-sm btn-color" style="--btn-bg:#4f6cff;--btn-ink:#fff;">${deferredPrompt ? "Install" : "Steps"}</button>
      </div>
    ` : "";

    const unhinged = D().DO_OR_DRINK.filter(x => x.diff === "UNHINGED");
    const sampleDare = unhinged[Math.floor(Math.random() * unhinged.length)] || D().DO_OR_DRINK[0];
    const featured = D().GAMES.slice(1, 7).map(g => `
      <button class="game-card" style="--gc:${g.color};" data-open-game="${g.id}">
        <span class="gc-badge">${E().icon(g.icon, 19)}</span>
        <div>
          <div class="gc-name">${esc(g.name)}</div>
          <div class="gc-tag">${esc(g.tag)}</div>
        </div>
      </button>
    `).join("");

    const homePacks = D().DOD_PACKS.filter(x => x.id !== "all").map(pk => `
      <button class="pack-pill" style="--pc:${pk.color};border-color:${pk.color}66;color:${pk.color};" data-dod-quick="${pk.id}">${esc(pk.label)}</button>
    `).join("");

    return `
      <div class="stack anim-in" style="gap:14px;">
        ${installHtml}

        <section class="hero-dod">
          <div class="row-between">
            <span class="section-label" style="color:#f72585;">Main Game · ${D().DO_OR_DRINK.length} Wild Dares</span>
            <span class="mono" style="font-size:11px;font-weight:800;color:#ffb703;">UNHINGED + SAVAGE</span>
          </div>
          <div>
            <h2 class="hero-title" style="font-size:31px;">Do or Drink</h2>
            <p class="hero-sub">High-stakes, bold, slightly naughty (non-sexual) dares with live timers, target callouts, and bigger penalties.</p>
          </div>
          <div class="hero-dod-sample">
            <span style="color:#ff4d6d;font-size:10.5px;letter-spacing:0.1em;font-weight:900;display:block;margin-bottom:4px;">LIVE PREVIEW · UNHINGED</span>
            ${esc(sampleDare.text.replaceAll("{target}", currentPlayer().name))}
          </div>
          <div class="pack-strip">${homePacks}</div>
          <div class="row" style="flex-wrap:nowrap;">
            <button id="btn-dod-main" class="btn btn-color" style="flex:1.6;min-height:52px;font-size:15px;white-space:nowrap;--btn-bg:#f72585;--btn-ink:#000;">Play Do or Drink</button>
            <button id="btn-random" class="btn" style="flex:1;min-height:52px;white-space:nowrap;">Random</button>
          </div>
        </section>

        <section class="panel stack">
          <div class="row-between">
            <span class="section-label">Players (${state.players.length}/12)</span>
            ${state.players.length ? `<button id="pl-clear" class="btn-ghost" style="font-size:12px;">Clear</button>` : `<button id="pl-seed" class="btn-ghost" style="font-size:12px;color:#00e5a0;">Add 4</button>`}
          </div>
          <div class="chips">
            ${state.players.map(p => `<span class="chip"><span class="chip-dot" style="background:${p.color};"></span>${esc(p.name)}<button class="chip-x" data-rm="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></span>`).join("")}
          </div>
          <form id="pl-form" class="input-row">
            <input id="pl-in" type="text" maxlength="16" placeholder="Add friend's name…" autocomplete="off" />
            <button type="submit" class="btn btn-white" ${state.players.length >= 12 ? "disabled" : ""}>Add</button>
          </form>
        </section>

        <section class="panel stack">
          <span class="section-label">Intensity</span>
          <div class="intensity-row">
            ${Object.values(D().INTENSITY).map(x => `
              <button class="int-pill ${state.intensity === x.id ? "active" : ""}" data-int="${x.id}">
                <span class="t">${esc(x.label)}</span>
                <span class="d">${esc(x.desc)}</span>
              </button>
            `).join("")}
          </div>
        </section>

        <div class="row-between" style="padding:2px 2px 0;">
          <span class="section-label">More Mini-Games</span>
          <button id="see-all-games" class="btn-ghost" style="font-size:12px;color:#00bbf9;padding:0;min-height:auto;">All ${D().GAMES.length} →</button>
        </div>
        <div class="game-grid">${featured}</div>

        <div class="pace-note">Drink responsibly. Know your limit &amp; swap in water anytime.</div>
      </div>
    `;
  }

  function renderGamesTab() {
    return `
      <div class="stack anim-in">
        <div class="row-between" style="padding:2px;">
          <span class="section-label">All ${D().GAMES.length} Drinking Games</span>
          <span class="section-label mono" style="color:#00e5a0;">60fps Physics</span>
        </div>
        <div class="game-grid">
          ${D().GAMES.map(g => `
            <button class="game-card" style="--gc:${g.color};" data-open-game="${g.id}">
              <span class="gc-badge">${E().icon(g.icon, 19)}</span>
              <div>
                <div class="gc-name">${esc(g.name)}</div>
                <div class="gc-tag">${esc(g.tag)}</div>
              </div>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderRulesTab() {
    return `
      <div class="stack anim-in">
        <section class="panel stack">
          <span class="section-label" style="color:#ffb703;">Active House Rules (${state.rules.length})</span>
          <form id="rule-form" class="input-row">
            <input id="rule-in" type="text" maxlength="90" placeholder="Add a custom rule (e.g. Left hand only)…" autocomplete="off" />
            <button type="submit" class="btn btn-color" style="--btn-bg:#ffb703;--btn-ink:#000;">Add</button>
          </form>
        </section>
        <div class="list-box">
          ${state.rules.length ? state.rules.map((r, i) => `
            <div class="list-row">
              <div style="font-size:14px;font-weight:600;line-height:1.35;">${esc(r.text)}</div>
              <button class="chip-x" data-rm-rule="${i}" aria-label="Delete rule">×</button>
            </div>
          `).join("") : `<div class="list-row" style="color:var(--ink-dim);font-size:13.5px;">No rules yet. Pull a Jack in Kings Cup or add one above!</div>`}
        </div>
        <div class="panel stack">
          <span class="section-label">Caught someone breaking a rule?</span>
          <div class="pick-grid">
            ${state.players.map(p => `<button class="btn btn-sm" data-rule-pen="${p.id}" style="border-color:${p.color}66;">${esc(p.name)} +1</button>`).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function renderScoreTab() {
    const sorted = state.players.slice().sort((a, b) => b.drinks - a.drinks);
    const total = state.players.reduce((s, p) => s + p.drinks, 0);
    return `
      <div class="stack anim-in">
        <div class="row-between" style="padding:2px;">
          <span class="section-label" style="color:#00e5a0;">Drink Leaderboard</span>
          <span class="section-label mono">${total} total sips</span>
        </div>
        <div class="list-box">
          ${sorted.map((p, idx) => `
            <div class="list-row">
              <div class="row" style="gap:10px;flex-wrap:nowrap;min-width:0;">
                <span class="mono" style="color:var(--ink-faint);width:20px;font-weight:800;">#${idx + 1}</span>
                <span class="chip-dot" style="background:${p.color};width:11px;height:11px;"></span>
                <div style="min-width:0;">
                  <div style="font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.name)}</div>
                  <div style="font-size:11.5px;color:var(--ink-dim);">${p.dares || 0} dares done${idx === 0 && p.drinks > 0 ? " · Leading sips" : ""}</div>
                </div>
              </div>
              <div class="row" style="flex-wrap:nowrap;gap:6px;">
                <button class="icon-btn" style="width:32px;height:32px;" data-sc="${p.id}:-1">−</button>
                <span class="mono" style="min-width:28px;text-align:center;font-weight:900;font-size:16px;">${p.drinks}</span>
                <button class="icon-btn" style="width:32px;height:32px;" data-sc="${p.id}:1">+</button>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="panel stack">
          <span class="section-label">Recent Activity</span>
          ${state.log.length
            ? state.log.slice(0, 8).map(l => `<div style="font-size:13px;color:var(--ink-dim);border-bottom:1px solid var(--line);padding:6px 0;">${esc(l.text)}</div>`).join("")
            : `<div style="font-size:13px;color:var(--ink-faint);">No drinks logged yet tonight.</div>`}
        </div>
        <button id="sc-reset" class="btn btn-danger btn-block">Reset Tonight's Scores</button>
      </div>
    `;
  }

  function renderModal() {
    const root = document.getElementById("modal-root");
    if (!state.modal) { root.className = "hidden"; root.innerHTML = ""; return; }
    if (state.modal === "install") {
      root.className = "modal-layer";
      root.innerHTML = `
        <div class="modal-backdrop" id="md-bg"></div>
        <div class="modal-sheet">
          <div class="row-between">
            <strong style="font-size:17px;">Install Ping to Home Screen</strong>
            <button id="md-x" class="icon-btn" style="width:32px;height:32px;">×</button>
          </div>
          <div class="row" style="flex-wrap:nowrap;gap:12px;">
            <img src="./icon-192.png" class="brand-img" alt="Ping icon" style="width:52px;height:52px;" />
            <div style="font-size:13.5px;color:var(--ink-dim);line-height:1.4;">Shows up as <strong style="color:#fff;">Ping</strong> with this clean icon, opens full-screen, and runs offline.</div>
          </div>
          <div class="panel stack" style="gap:6px;">
            <span class="section-label" style="color:#00e5a0;">Android (Chrome)</span>
            <div style="font-size:13.5px;line-height:1.5;color:var(--ink-dim);">1. Tap <strong style="color:#fff;">⋮</strong> in the top-right corner of Chrome.<br>2. Tap <strong style="color:#fff;">Add to Home screen</strong> → <strong style="color:#fff;">Install</strong>.<br>3. Confirm <strong style="color:#fff;">Install</strong>.</div>
          </div>
          <div class="panel stack" style="gap:6px;">
            <span class="section-label" style="color:#00bbf9;">iPhone (Safari)</span>
            <div style="font-size:13.5px;line-height:1.5;color:var(--ink-dim);">1. Tap <strong style="color:#fff;">Share</strong> at the bottom of Safari.<br>2. Scroll and tap <strong style="color:#fff;">Add to Home Screen</strong> → <strong style="color:#fff;">Add</strong>.</div>
          </div>
        </div>
      `;
      document.getElementById("md-bg").onclick = () => { state.modal = null; renderModal(); };
      document.getElementById("md-x").onclick = () => { state.modal = null; renderModal(); };
    }
  }

  function bindShell() {
    document.getElementById("tb-sound").onclick = () => { state.sound = !state.sound; save(); render(); };
    document.getElementById("tb-awake").onclick = toggleAwake;
    document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { E().sfx.tap(); state.tab = b.getAttribute("data-tab"); render(); });
    document.querySelectorAll("[data-open-game]").forEach(b => b.onclick = () => launchGame(b.getAttribute("data-open-game")));

    if (state.tab === "play") {
      const inst = document.getElementById("inst-btn");
      if (inst) inst.onclick = async () => {
        if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; render(); }
        else { state.modal = "install"; renderModal(); }
      };
      const dodMain = document.getElementById("btn-dod-main");
      if (dodMain) dodMain.onclick = () => { state.dodPack = "all"; launchGame("dod"); };
      document.querySelectorAll("[data-dod-quick]").forEach(b => b.onclick = () => {
        state.dodPack = b.getAttribute("data-dod-quick");
        launchGame("dod");
      });
      const rnd = document.getElementById("btn-random");
      if (rnd) rnd.onclick = () => launchGame(D().GAMES[Math.floor(Math.random() * D().GAMES.length)].id);
      const all = document.getElementById("see-all-games");
      if (all) all.onclick = () => { state.tab = "games"; render(); };

      const form = document.getElementById("pl-form");
      if (form) form.onsubmit = e => {
        e.preventDefault();
        const inp = document.getElementById("pl-in");
        const name = (inp.value || "").trim().slice(0, 16);
        if (!name || state.players.length >= 12) return;
        const col = D().PLAYER_COLORS[state.players.length % D().PLAYER_COLORS.length];
        state.players.push({ id: uid("p"), name, color: col, drinks: 0, dares: 0 });
        save(); E().sfx.tap(); render();
        const nx = document.getElementById("pl-in"); if (nx) nx.focus();
      };
      document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => {
        state.players = state.players.filter(p => p.id !== b.getAttribute("data-rm"));
        save(); E().sfx.tap(); render();
      });
      const clr = document.getElementById("pl-clear");
      if (clr) clr.onclick = () => { state.players = []; save(); render(); };
      const sd = document.getElementById("pl-seed");
      if (sd) sd.onclick = () => { state.players = ["Alex", "Sam", "Jade", "Liam"].map((n, i) => ({ id: uid("p"), name: n, color: D().PLAYER_COLORS[i], drinks: 0, dares: 0 })); save(); render(); };
      document.querySelectorAll("[data-int]").forEach(b => b.onclick = () => {
        state.intensity = b.getAttribute("data-int"); save(); E().sfx.tap(); render();
      });
    } else if (state.tab === "rules") {
      document.getElementById("rule-form").onsubmit = e => {
        e.preventDefault();
        const inp = document.getElementById("rule-in");
        const text = (inp.value || "").trim().slice(0, 90);
        if (!text) return;
        state.rules.unshift({ id: uid("r"), text });
        save(); E().sfx.win(); render();
      };
      document.querySelectorAll("[data-rm-rule]").forEach(b => b.onclick = () => {
        state.rules.splice(Number(b.getAttribute("data-rm-rule")), 1);
        save(); E().sfx.tap(); render();
      });
      document.querySelectorAll("[data-rule-pen]").forEach(b => b.onclick = () => {
        addDrinks(b.getAttribute("data-rule-pen"), 1, "Broke rule"); E().sfx.drink();
      });
    } else if (state.tab === "score") {
      document.querySelectorAll("[data-sc]").forEach(b => b.onclick = () => {
        const [id, d] = b.getAttribute("data-sc").split(":");
        const p = state.players.find(x => x.id === id);
        if (p) p.drinks = Math.max(0, p.drinks + Number(d));
        save(); E().sfx.tap(); render();
      });
      document.getElementById("sc-reset").onclick = () => {
        state.players.forEach(p => { p.drinks = 0; p.dares = 0; });
        state.log = []; state.lastUndo = null;
        save(); toast("Scores cleared!"); render();
      };
    }
  }

  E().initFx();
  render();

  return { state, currentPlayer, nextTurn, intensityObj, scaledSips, addDrinks, addDareWin, openRulesTab };
})();
