(() => {
  "use strict";

  /* ------------------------------------------------------------------
     DATA: Tongue-in-cheek etiquette decks
  ------------------------------------------------------------------ */

  const FORMALITY = {
    tea:    { id: "tea",    label: "Afternoon Tea", tagline: "Gentle pace · 1–2 units", baseUnits: 1, timerSec: 7, parMs: 420 },
    dinner: { id: "dinner", label: "Dinner Party",  tagline: "Balanced · 1–3 units",    baseUnits: 1, timerSec: 5, parMs: 350 },
    gala:   { id: "gala",   label: "Formal Gala",   tagline: "Brisk pace · 2–4 units",  baseUnits: 2, timerSec: 4, parMs: 290 }
  };

  const MODULES = [
    { id: "verdict", name: "Peer Recognition",    desc: "Point on three — majority refreshes", accent: "var(--c1)" },
    { id: "reflex",  name: "Reflex Verification", desc: "Duel or beat the composure par",      accent: "var(--c2)" },
    { id: "bylaws",  name: "Standing Bylaws",     desc: "Enact house rules across rounds",     accent: "var(--c3)" },
    { id: "cards",   name: "Probability Call",    desc: "High/low & color streak draw",        accent: "var(--c4)" },
    { id: "timed",   name: "Verbal Composure",    desc: "Name three before the ring closes",   accent: "var(--c5)" },
    { id: "debate",  name: "Consensus Audit",     desc: "Hot takes — minority adjusts",        accent: "var(--c6)" },
    { id: "wheel",   name: "The Rotating Tray",   desc: "Spin for perks, stakes & detours",    accent: "var(--primary)" }
  ];

  const VERDICT_PROMPTS = [
    "Most likely to say 'let me double check' and forget entirely",
    "Most likely to leave a group chat unread for three business days",
    "Most likely to insist they know a shortcut that adds 18 minutes",
    "Most likely to survive the longest on pure confidence and snacks",
    "Most likely to reply 'haha yeah' after hearing zero syllables",
    "Most likely to bring an umbrella solely on sunny afternoons",
    "Most likely to become friends with the restaurant staff before dessert",
    "Most likely to start a 'quick 5-minute errand' and return at dusk",
    "Most likely to hold an unnecessarily strong opinion about toaster settings",
    "Most likely to over-tip out of mild social panic",
    "Most likely to say 'I hate drama' while requesting every detail",
    "Most likely to lose their keys while holding them in their other hand",
    "Most likely to turn a simple story into a four-season documentary",
    "Most likely to cancel plans and immediately feel like royalty",
    "Most likely to buy a decorative pillow that costs more than a meal",
    "Most likely to politely eat the wrong food order rather than speak up",
    "Most likely to have 47 browser tabs open for 'things to read soon'",
    "Most likely to accidentally wave back at someone waving behind them",
    "Most likely to text 'on my way!' while still looking for matching socks",
    "Most likely to reorganize a shelf that belongs to someone else",
    "Most likely to win an argument three days later in the shower",
    "Most likely to remember everyone's birthday but forget their own PIN",
    "Most likely to treat the thermostat like a diplomatic crisis",
    "Most likely to recommend a show with 'trust me, push through episode 9'",
    "Most likely to bring a full first-aid kit to a backyard picnic",
    "Most likely to quote a film nobody else at the table has seen",
    "Most likely to clap when a plane lands — even mildly",
    "Most likely to keep a backup phone charger in at least three bags"
  ];

  const BYLAWS_DECK = [
    { title: "The Surname Mandate", rule: "Address every player by a formal title or invented surname. First names earn 1 courtesy infraction." },
    { title: "Opposite Hand Protocol", rule: "Handle your glass strictly with your non-dominant hand until repealed." },
    { title: "Unimpeachable Doubt", rule: "Begin any factual claim with 'Allegedly' or 'Sources suggest'." },
    { title: "No Filler Words", rule: "Avoid the words 'literally', 'basically', and 'honestly'. Slip-ups require recalibration." },
    { title: "The Quiet Yes", rule: "You may not say 'yes' or 'yeah'. Nod, say 'indeed', or find another synonym." },
    { title: "Thumb Check", rule: "Whenever the current speaker gently places a thumb on the table edge, the last player to mirror it refreshes." },
    { title: "No Pointing", rule: "Pointing with an index finger is unrefined. Gesture gracefully with an open palm instead." },
    { title: "Mirror Echo", rule: "Whenever anyone refreshes their glass, the player to their left must offer a quiet nod of approval." },
    { title: "Elbows Elevated", rule: "Keep elbows off the table surface during active rounds — posture matters." },
    { title: "Rhetorical Restraint", rule: "Avoid answering a question with another question unless you raise both eyebrows." },
    { title: "The Courtesy Clause", rule: "No checking phones face-up. First glance earns 2 units of undivided attention." },
    { title: "Formal Apologies", rule: "Anyone who laughs before a joke finishes must say 'My sincerest regrets' or pay 1 unit." },
    { title: "Whispered Compliments", rule: "Before logging units on someone else, offer them one remarkably specific compliment." },
    { title: "Table Echo", rule: "Nobody may say the word 'glass', 'cup', or 'water'. Call it 'the vessel'." },
    { title: "No Crossed Arms", rule: "Keep an open, welcoming silhouette — crossed arms incur a 1-unit posture adjustment." },
    { title: "The Host's Pause", rule: "Before taking your turn in any round, pause for one full beat and clear your throat politely." },
    { title: "No Apologies", rule: "Saying 'sorry' for anything trivial costs 1 unit. Substitute 'how delightful' instead." },
    { title: "The Accent Shift", rule: "Read every on-screen card aloud in the voice of a tired museum docent." }
  ];

  const TIMED_PROMPTS = [
    "Name 3 polite excuses to leave a gathering early",
    "Name 3 things people mysteriously lose under car seats",
    "Name 3 classic items found in every junk drawer",
    "Name 3 films people pretend they have definitely seen",
    "Name 3 vegetables that divide a dinner table",
    "Name 3 things you check twice before locking the front door",
    "Name 3 phrases that immediately mean bad news in an email",
    "Name 3 chores people magically forget when guests visit",
    "Name 3 toppings that should never meet on a sandwich",
    "Name 3 sounds that instantly ruin a peaceful morning",
    "Name 3 suspiciously optimistic New Year's resolutions",
    "Name 3 things people pack for a weekend trip and never use",
    "Name 3 small inconveniences that feel strangely personal",
    "Name 3 animals that look like they could run a small business",
    "Name 3 board games capable of testing lifelong friendships",
    "Name 3 objects you pretend to inspect carefully in a fancy shop",
    "Name 3 breakfasts that secretly count as dessert",
    "Name 3 things people do while pretending to listen on a call",
    "Name 3 household noises that make everyone freeze at midnight",
    "Name 3 reasons to dramatically sigh while opening a spreadsheet",
    "Name 3 classic gifts people gently re-gift",
    "Name 3 fictional places that need better zoning laws",
    "Name 3 words that sound far fancier than they are",
    "Name 3 habits you only notice when staying at someone else's home",
    "Name 3 things better bought in the smallest possible size",
    "Name 3 topics strictly banned five minutes before bedtime"
  ];

  const DEBATE_PROMPTS = [
    { topic: "Soup classification", a: "Soup is a meal", b: "Soup is a warm beverage" },
    { topic: "Text reply cadence", a: "Reply within 10 seconds", b: "Reply 4 hours later on principle" },
    { topic: "Aircraft seating", a: "Window seat (wall control)", b: "Aisle seat (freedom)" },
    { topic: "Alarm strategy", a: "One sharp alarm", b: "Seven alarms spaced 3 min apart" },
    { topic: "Toast doneness", a: "Lightly warm bread", b: "Audibly structural crunch" },
    { topic: "Grocery navigation", a: "Strict written list", b: "Pure aisle-by-aisle vibes" },
    { topic: "Movie endings", a: "Everything neatly resolved", b: "Ambiguous cut to black" },
    { topic: "Weather preference", a: "Crisp sweater autumn", b: "Endless blazing July" },
    { topic: "Dishwashing ethics", a: "Wash right after eating", b: "'Let it soak' overnight" },
    { topic: "Birthday dinners", a: "Quiet table of four", b: "Loud table of fourteen" },
    { topic: "Book endings", a: "Never peek ahead", b: "Check the last line immediately" },
    { topic: "Phone battery", a: "Charge at 45% just in case", b: "Ride 2% like a stunt driver" },
    { topic: "Holiday lights", a: "Warm timeless white", b: "Full chaotic rainbow" },
    { topic: "Shower timing", a: "Morning wake-up", b: "Evening reset" },
    { topic: "Coffee vs. tea", a: "Coffee supremacy", b: "Tea civilization" },
    { topic: "Hotel pillows", a: "Firm skyscraper stack", b: "Soft cloud that disappears" },
    { topic: "Cinema snacks", a: "Savory popcorn", b: "Strictly confectionery" },
    { topic: "Leftovers", a: "Eat cold straight from fridge", b: "Reheat properly on a plate" },
    { topic: "Directions", a: "Silent map screen", b: "Loud turn-by-turn voice" },
    { topic: "Group photos", a: "One candid capture", b: "Twelve slightly different angles" },
    { topic: "Volume numbers", a: "Even numbers / multiples of 5", b: "Whatever sounds right (even 17)" },
    { topic: "Weekend plans", a: "Booked weeks ahead", b: "Decided at 11:45 AM" }
  ];

  const WHEEL_SLICES = [
    { id: "toast",    label: "Table Toast",   detail: "Every guest takes 1 dignified unit together.", action: "toast",    color: "var(--c1)" },
    { id: "delegate", label: "Pass Honor",    detail: "Choose any guest to take 2 courtesy units.",   action: "delegate", color: "var(--c2)" },
    { id: "double",   label: "2x Stakes",     detail: "The very next assessment counts double!",      action: "double",   color: "var(--c3)" },
    { id: "bylaw",    label: "New Bylaw",     detail: "Jump immediately to enact a Standing Bylaw.",  action: "bylaws",   color: "var(--c4)" },
    { id: "immunity", label: "Grace Pass",    detail: "Current guest earns 1 Immunity Token.",        action: "immunity", color: "var(--c5)" },
    { id: "reflex",   label: "Reflex Duel",   detail: "Two guests settle composure by reaction.",     action: "reflex",   color: "var(--c6)" },
    { id: "verdict",  label: "Quick Verdict", detail: "Immediate Peer Recognition pointing round.",   action: "verdict",  color: "var(--c1)" },
    { id: "timed",    label: "5s Challenge",  detail: "Current guest faces Verbal Composure.",        action: "timed",    color: "var(--c2)" }
  ];

  const SUITS = [
    { id: "spades",   symbol: "♠", color: "dark" },
    { id: "hearts",   symbol: "♥", color: "red" },
    { id: "diamonds", symbol: "♦", color: "red" },
    { id: "clubs",    symbol: "♣", color: "dark" }
  ];

  const RANKS = [
    { value: 2, label: "2" }, { value: 3, label: "3" }, { value: 4, label: "4" },
    { value: 5, label: "5" }, { value: 6, label: "6" }, { value: 7, label: "7" },
    { value: 8, label: "8" }, { value: 9, label: "9" }, { value: 10, label: "10" },
    { value: 11, label: "J" }, { value: 12, label: "Q" }, { value: 13, label: "K" },
    { value: 14, label: "A" }
  ];

  const SAMPLE_GUESTS = ["Clara", "Devon", "Mina", "Theo"];

  /* ------------------------------------------------------------------
     STORAGE, HAPTICS, THEME & AUDIO
  ------------------------------------------------------------------ */

  function loadSaved() {
    try { return JSON.parse(localStorage.getItem("table_manners_v1") || "null"); } catch { return null; }
  }

  function saveState() {
    try {
      localStorage.setItem("table_manners_v1", JSON.stringify({
        players: state.players,
        formality: state.formality,
        soundOn: state.soundOn,
        theme: state.theme
      }));
    } catch {}
  }

  function vibrate(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch {}
  }

  let audioCtx = null;
  function playTone(freq, duration = 0.08, type = "sine", vol = 0.06, delay = 0) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    } catch {}
  }

  const sfx = {
    tap:   () => { playTone(520, 0.045, "triangle", 0.045); vibrate(10); },
    pip:   () => { playTone(660, 0.07, "sine", 0.06); vibrate(18); },
    go:    () => { playTone(587.33, 0.14, "triangle", 0.08); playTone(880, 0.22, "sine", 0.07, 0.06); vibrate([30, 20, 40]); },
    bad:   () => { playTone(210, 0.14, "sawtooth", 0.045); playTone(165, 0.18, "sawtooth", 0.04, 0.08); vibrate([60, 30, 60]); },
    good:  () => { playTone(523.25, 0.1, "sine", 0.06); playTone(659.25, 0.12, "sine", 0.06, 0.07); playTone(783.99, 0.18, "sine", 0.06, 0.14); vibrate(25); },
    flip:  () => { playTone(380, 0.045, "triangle", 0.04); vibrate(12); },
    tick:  () => { playTone(920, 0.025, "square", 0.022); },
    chime: () => { playTone(440, 0.18, "sine", 0.065); playTone(659.25, 0.28, "sine", 0.055, 0.08); vibrate(18); }
  };

  /* ------------------------------------------------------------------
     PWA INSTALL & WAKE LOCK
  ------------------------------------------------------------------ */

  let deferredInstallPrompt = null;
  let wakeLock = null;

  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

  const isIos = () => /iPhone|iPad|iPod/i.test(navigator.userAgent);

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (state.view === "lobby") render();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    showToast("Table Manners installed on your phone!");
    render();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  async function toggleWakeLock() {
    if (!("wakeLock" in navigator)) {
      showToast("Screen stay-awake isn't supported on this browser.");
      return;
    }
    try {
      if (wakeLock) {
        await wakeLock.release();
        wakeLock = null;
        state.keepAwake = false;
        showToast("Screen sleep restored.");
      } else {
        wakeLock = await navigator.wakeLock.request("screen");
        state.keepAwake = true;
        wakeLock.addEventListener("release", () => { state.keepAwake = false; wakeLock = null; });
        showToast("Keeping screen awake during play.");
      }
      render();
    } catch {
      showToast("Could not lock screen awake.");
    }
  }

  /* ------------------------------------------------------------------
     HELPERS
  ------------------------------------------------------------------ */

  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const uid = (prefix = "id") => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function makeDeck() {
    const cards = [];
    for (const s of SUITS) for (const r of RANKS) cards.push({ suit: s, rank: r });
    return shuffle(cards);
  }

  function drawFromBag(bagKey, source) {
    if (!state.bags[bagKey] || state.bags[bagKey].length === 0) {
      state.bags[bagKey] = shuffle(source.map((_, i) => i));
    }
    return source[state.bags[bagKey].pop()];
  }

  const getFormality = () => FORMALITY[state.formality] || FORMALITY.dinner;
  const unitWord = n => n === 1 ? "unit" : "units";
  const calcUnits = (mult = 1) => Math.max(1, Math.round(getFormality().baseUnits * mult * (state.doubleNext ? 2 : 1)));
  const getPlayer = id => state.players.find(p => p.id === id) || state.players[0];
  const currentPlayer = () => state.players.length ? state.players[state.turnIdx % state.players.length] : { id: "g", name: "Guest", units: 0, infractions: 0, immunity: 0 };
  const pickOpponent = exId => {
    const pool = state.players.filter(p => p.id !== exId);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : currentPlayer();
  };

  function consumeDoubleStake() {
    if (state.doubleNext) { state.doubleNext = false; return true; }
    return false;
  }

  function logEvent(text) {
    state.history.unshift({ id: uid("ev"), round: state.round, text });
    if (state.history.length > 24) state.history.pop();
  }

  function addUnits(playerId, amount, reason = "", isInfraction = false) {
    const p = getPlayer(playerId);
    if (!p || amount <= 0) return null;
    p.units += amount;
    if (isInfraction) p.infractions += 1;
    logEvent(`${p.name}: +${amount} ${unitWord(amount)}${reason ? ` — ${reason}` : ""}`);
    state.lastUndo = { playerId: p.id, amount, isInfraction };
    saveState();
    return p;
  }

  function useImmunity(playerId, avoided) {
    const p = getPlayer(playerId);
    if (!p || p.immunity <= 0) return false;
    p.immunity -= 1;
    logEvent(`${p.name} redeemed a Grace Pass (avoided ${avoided} ${unitWord(avoided)})`);
    showToast(`${p.name} used a Grace Pass — excused!`);
    sfx.good();
    saveState();
    return true;
  }

  function undoLastUnit() {
    if (!state.lastUndo) return;
    const { playerId, amount, isInfraction } = state.lastUndo;
    const p = getPlayer(playerId);
    if (p) {
      p.units = Math.max(0, p.units - amount);
      if (isInfraction) p.infractions = Math.max(0, p.infractions - 1);
      logEvent(`Adjusted ${p.name} (${amount} ${unitWord(amount)} reversed)`);
    }
    state.lastUndo = null;
    saveState();
    showToast("Last adjustment reversed.");
    render();
  }

  let toastTimer = null;
  function showToast(msg, canUndo = false) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    if (toastTimer) clearTimeout(toastTimer);
    root.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${canUndo ? `<button id="toast-undo" class="btn-ghost" style="padding:0;min-height:auto;font-weight:700;text-decoration:underline;">Undo</button>` : ""}</div>`;
    const u = document.getElementById("toast-undo");
    if (u) u.onclick = () => { undoLastUnit(); root.innerHTML = ""; };
    toastTimer = setTimeout(() => { root.innerHTML = ""; }, 3150);
  }

  function applyTheme(t) {
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
  }

  /* ------------------------------------------------------------------
     TIMERS
  ------------------------------------------------------------------ */

  let countdownInterval = null;
  let reflexTimeout = null;
  let timedRaf = null;
  let wheelRaf = null;

  function clearAllTimers() {
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    if (reflexTimeout) { clearTimeout(reflexTimeout); reflexTimeout = null; }
    if (timedRaf) { cancelAnimationFrame(timedRaf); timedRaf = null; }
    if (wheelRaf) { cancelAnimationFrame(wheelRaf); wheelRaf = null; }
  }

  /* ------------------------------------------------------------------
     STATE
  ------------------------------------------------------------------ */

  const saved = loadSaved();
  const initialPlayers = (saved && Array.isArray(saved.players) && saved.players.length >= 2)
    ? saved.players.map(p => ({ id: p.id || uid("p"), name: String(p.name).slice(0, 18), units: Number(p.units) || 0, infractions: Number(p.infractions) || 0, immunity: Number(p.immunity) || 0 }))
    : SAMPLE_GUESTS.map(name => ({ id: uid("p"), name, units: 0, infractions: 0, immunity: 0 }));

  const state = {
    view: "lobby",
    playlistMode: true,
    activeModule: "verdict",
    round: 1,
    turnIdx: 0,
    formality: (saved && FORMALITY[saved.formality]) ? saved.formality : "dinner",
    soundOn: saved ? Boolean(saved.soundOn) : true,
    theme: (saved && (saved.theme === "light" || saved.theme === "dark")) ? saved.theme : "auto",
    keepAwake: false,
    players: initialPlayers,
    activeBylaws: [],
    doubleNext: false,
    history: [],
    lastUndo: null,
    drawer: null, // "ledger" | "bylaws" | "modules" | "install"
    confirmResetLedger: false,
    bags: { verdict: [], bylaws: [], timed: [], debate: [] },
    playlistQueue: [],
    verdict: { prompt: null, phase: "ready", count: 3, chosenId: null, awardedUnits: 0 },
    reflex: { mode: "duel", p1Id: null, p2Id: null, phase: "idle", goAt: 0, resultText: "", subText: "", awardedUnits: 0 },
    bylaws: { candidate: null, enacted: false, replacing: false },
    cards: { deck: makeDeck(), current: null, history: [], streak: 0, lastOutcome: null, guessType: "hl", delegated: false },
    timed: { prompt: null, remainingMs: 5000, totalMs: 5000, startedAt: 0, lastBeepSec: -1, phase: "ready", outcomeText: "", passed: null, units: 2 },
    debate: { prompt: null, votesA: 0, votesB: 0, phase: "vote", selectedMinority: [], loggedMinority: false },
    wheel: { rotation: 0, spinning: false, resultSlice: null, resolved: false }
  };

  applyTheme(state.theme);

  /* ------------------------------------------------------------------
     FLOW
  ------------------------------------------------------------------ */

  function nextPlaylistModule() {
    if (state.playlistQueue.length === 0) {
      state.playlistQueue = shuffle(["verdict", "cards", "timed", "debate", "reflex", "bylaws", "wheel"]);
      if (state.playlistQueue[state.playlistQueue.length - 1] === state.activeModule) {
        state.playlistQueue.unshift(state.playlistQueue.pop());
      }
    }
    return state.playlistQueue.pop();
  }

  function pickUniqueBylaw() {
    const active = new Set(state.activeBylaws.map(b => b.title));
    for (let i = 0; i < 8; i++) {
      const c = drawFromBag("bylaws", BYLAWS_DECK);
      if (!active.has(c.title)) return c;
    }
    return drawFromBag("bylaws", BYLAWS_DECK);
  }

  function setupModule(modId) {
    clearAllTimers();
    state.activeModule = modId;
    if (modId === "verdict") {
      state.verdict = { prompt: drawFromBag("verdict", VERDICT_PROMPTS), phase: "ready", count: 3, chosenId: null, awardedUnits: 0 };
    } else if (modId === "reflex") {
      const p1 = currentPlayer();
      state.reflex = { mode: state.players.length >= 2 ? "duel" : "solo", p1Id: p1.id, p2Id: pickOpponent(p1.id).id, phase: "idle", goAt: 0, resultText: "", subText: "", awardedUnits: 0 };
    } else if (modId === "bylaws") {
      state.bylaws = { candidate: pickUniqueBylaw(), enacted: false, replacing: false };
    } else if (modId === "cards") {
      if (state.cards.deck.length < 3) state.cards.deck = makeDeck();
      if (!state.cards.current) {
        state.cards.current = state.cards.deck.pop();
        state.cards.history = [state.cards.current];
      }
      state.cards.lastOutcome = null;
      state.cards.delegated = false;
    } else if (modId === "timed") {
      const total = getFormality().timerSec * 1000;
      state.timed = { prompt: drawFromBag("timed", TIMED_PROMPTS), remainingMs: total, totalMs: total, startedAt: 0, lastBeepSec: -1, phase: "ready", outcomeText: "", passed: null, units: calcUnits(2) };
    } else if (modId === "debate") {
      state.debate = { prompt: drawFromBag("debate", DEBATE_PROMPTS), votesA: 0, votesB: 0, phase: "vote", selectedMinority: [], loggedMinority: false };
    } else if (modId === "wheel") {
      state.wheel.spinning = false;
      state.wheel.resultSlice = null;
      state.wheel.resolved = false;
    }
  }

  function startEvening() {
    if (state.players.length < 2) return showToast("Add at least two guests to begin.");
    sfx.chime();
    state.view = "play";
    state.playlistMode = true;
    state.round = 1;
    state.turnIdx = 0;
    state.playlistQueue = ["verdict", "reflex", "cards", "timed", "debate", "bylaws", "wheel"].reverse();
    setupModule(state.playlistQueue.pop());
    render();
  }

  function startSingleModule(modId) {
    if (state.players.length < 2) return showToast("Add at least two guests to begin.");
    sfx.tap();
    state.view = "play";
    state.playlistMode = false;
    setupModule(modId);
    render();
  }

  function advanceRound(forced = null) {
    sfx.tap();
    state.round += 1;
    state.turnIdx = (state.turnIdx + 1) % Math.max(1, state.players.length);
    setupModule(forced || (state.playlistMode ? nextPlaylistModule() : state.activeModule));
    render();
  }

  /* ------------------------------------------------------------------
     ICONS
  ------------------------------------------------------------------ */

  const soundSvg = on => on
    ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`
    : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

  const themeSvg = () => state.theme === "dark"
    ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
    : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

  /* ------------------------------------------------------------------
     RENDER
  ------------------------------------------------------------------ */

  function render() {
    document.getElementById("app").innerHTML = state.view === "lobby" ? renderLobby() : renderPlayShell();
    bindEvents();
    renderDrawer();
  }

  function renderLobby() {
    const showInstall = !isStandalone();
    const installBanner = showInstall ? `
      <div class="install-banner">
        <div class="text">
          <strong>Add to Home Screen</strong>
          <span>${deferredInstallPrompt ? "Install for full-screen offline play." : "Run full-screen like a native phone app."}</span>
        </div>
        <button id="install-app-btn" class="btn btn-primary btn-sm">${deferredInstallPrompt ? "Install" : "How to Add"}</button>
      </div>
    ` : "";

    const chips = state.players.map(p => `
      <span class="chip">${esc(p.name)}<button class="chip-x" data-remove="${p.id}" aria-label="Remove ${esc(p.name)}">×</button></span>
    `).join("");

    const fOpts = Object.values(FORMALITY).map(f => `
      <button class="formality-opt ${state.formality === f.id ? "active" : ""}" data-formality="${f.id}">
        <div class="title">${esc(f.label)}</div>
        <div class="meta">${esc(f.tagline)}</div>
      </button>
    `).join("");

    const tiles = MODULES.map(m => `
      <button class="mod-tile" data-launch="${m.id}">
        <div class="row-between"><span class="dot" style="background:${m.accent}"></span><span style="font-size:11.5px;color:var(--ink-muted);font-weight:600;">Play →</span></div>
        <div class="name">${esc(m.name)}</div>
        <div class="desc">${esc(m.desc)}</div>
      </button>
    `).join("");

    return `
      <div class="stack anim-stage" style="gap:16px;padding-top:4px;">
        <header class="header-row">
          <div class="brand-row">
            <img src="./icon-192.png" alt="Table Manners emblem" class="brand-icon" />
            <div>
              <div class="eyebrow">Volume IV · Etiquette</div>
              <h1 class="serif">Table Manners</h1>
            </div>
          </div>
          <div class="icon-group">
            <button id="theme-btn" class="btn btn-icon" aria-label="Switch theme">${themeSvg()}</button>
            <button id="sound-btn" class="btn btn-icon" aria-label="Toggle sound">${soundSvg(state.soundOn)}</button>
          </div>
        </header>

        <p class="subtitle" style="margin-top:-6px;">A structured evening assessment of poise, reflexes, consensus, and timely hydration.</p>

        ${installBanner}

        <section class="card stack">
          <div class="stack" style="gap:10px;">
            <div class="row-between">
              <label for="guest-input" class="eyebrow">Seated Guests (${state.players.length}/12)</label>
              ${state.players.length === 0
                ? `<button id="seed-btn" class="btn-ghost" style="font-size:12px;">Restore sample guests</button>`
                : `<button id="clear-btn" class="btn-ghost" style="font-size:12px;color:var(--ink-muted);">Clear all</button>`}
            </div>
            <div class="chips">${chips || `<span style="font-size:12.5px;color:var(--ink-muted);">Seat at least two guests below.</span>`}</div>
            <form id="guest-form" class="input-row">
              <input id="guest-input" type="text" maxlength="18" placeholder="Add a guest name…" autocomplete="off" />
              <button type="submit" class="btn" ${state.players.length >= 12 ? "disabled" : ""}>+ Seat</button>
            </form>
          </div>

          <div class="divider-top stack" style="gap:10px;">
            <div class="eyebrow">Formality Level</div>
            <div class="formality-grid">${fOpts}</div>
          </div>

          <div class="row" style="padding-top:4px;">
            <button id="start-btn" class="btn btn-primary" style="flex:1;min-width:200px;min-height:50px;font-size:15px;" ${state.players.length < 2 ? "disabled" : ""}>Begin the Evening →</button>
            <button id="ledger-btn" class="btn" style="min-height:50px;">Ledger</button>
          </div>
        </section>

        <section class="stack" style="gap:10px;">
          <div class="row-between"><span class="eyebrow">Or Choose One Assessment</span><span style="font-size:12px;color:var(--ink-muted);">7 modules</span></div>
          <div class="mod-grid">${tiles}</div>
        </section>

        <footer class="house-note">
          House note: Any beverage satisfies an etiquette unit — sparkling water, tea, or whatever rests in your glass. Keep the evening civil and pace yourself.
        </footer>
      </div>
    `;
  }

  function renderPlayShell() {
    const mod = MODULES.find(m => m.id === state.activeModule) || MODULES[0];
    const totalUnits = state.players.reduce((s, p) => s + p.units, 0);
    const bylawStrip = state.activeBylaws.length ? `
      <button id="bylaw-strip" class="strip">
        <div class="row" style="min-width:0;flex-wrap:nowrap;">
          <span class="dot" style="background:var(--c3)"></span>
          <strong style="flex-shrink:0;">Bylaw${state.activeBylaws.length > 1 ? `s (${state.activeBylaws.length})` : ""}:</strong>
          <span class="truncate">${esc(state.activeBylaws[0].title)}</span>
        </div>
        <strong style="color:var(--primary);flex-shrink:0;">Log slip</strong>
      </button>
    ` : "";

    const doubleStrip = state.doubleNext ? `
      <div class="double-banner"><span>● Double Stakes Active</span><span class="mono">2×</span></div>
    ` : "";

    return `
      <div class="stack" style="flex:1;gap:12px;">
        <header class="topbar">
          <div class="row" style="min-width:0;flex-wrap:nowrap;">
            <button id="lobby-btn" class="btn btn-sm">← Lobby</button>
            <div style="min-width:0;">
              <div class="row" style="gap:6px;flex-wrap:nowrap;">
                <span class="dot" style="background:${mod.accent}"></span>
                <strong style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(mod.name)}</strong>
              </div>
              <div class="mono" style="font-size:11.5px;color:var(--ink-muted);">Round ${state.round} · ${state.playlistMode ? "Mixed" : "Single"}</div>
            </div>
          </div>
          <div class="top-actions">
            <button id="switch-btn" class="btn btn-sm">Switch</button>
            <button id="bylaws-btn" class="btn btn-sm">Bylaws <span class="mono" style="color:var(--ink-muted);">${state.activeBylaws.length}</span></button>
            <button id="ledger-btn" class="btn btn-sm">Ledger <span class="mono" style="color:var(--primary);">${totalUnits}</span></button>
            <button id="sound-btn" class="btn btn-icon" style="width:36px;min-height:36px;" aria-label="Toggle sound">${soundSvg(state.soundOn)}</button>
          </div>
        </header>

        ${doubleStrip}
        ${bylawStrip}

        <main class="anim-stage" style="flex:1;display:flex;flex-direction:column;">
          ${renderModule()}
        </main>

        <footer class="app-footer">
          <div>Spotlight: <strong style="color:var(--ink);">${esc(currentPlayer().name)}</strong></div>
          <div class="row" style="gap:6px;">
            ${state.lastUndo ? `<button id="undo-btn" class="btn btn-sm">Undo</button>` : ""}
            <button id="awake-btn" class="btn btn-sm" title="Keep phone screen awake">${state.keepAwake ? "Awake: On" : "Stay Awake"}</button>
            <button id="next-btn" class="btn btn-primary btn-sm">${state.playlistMode ? "Next →" : "Another →"}</button>
          </div>
        </footer>
      </div>
    `;
  }

  function renderModule() {
    switch (state.activeModule) {
      case "verdict": return renderVerdict();
      case "reflex":  return renderReflex();
      case "bylaws":  return renderBylaws();
      case "cards":   return renderCards();
      case "timed":   return renderTimed();
      case "debate":  return renderDebate();
      case "wheel":   return renderWheel();
      default:        return renderVerdict();
    }
  }

  function renderVerdict() {
    const v = state.verdict;
    const units = v.phase === "done" ? v.awardedUnits : calcUnits(1);
    const chosen = v.chosenId ? getPlayer(v.chosenId) : null;
    let bottom = "";
    if (v.phase === "ready") {
      bottom = `<div class="row center"><button id="v-count" class="btn btn-primary">Start 3–2–1 Pointing Count</button><button id="v-skip" class="btn">Jump to Verdict</button></div>`;
    } else if (v.phase === "counting") {
      bottom = `<div class="stack center" style="gap:8px;"><div class="count-circle mono">${v.count > 0 ? v.count : "→"}</div><div class="eyebrow">${v.count > 0 ? "Prepare your pointing hand…" : "Indicate your nominee now!"}</div></div>`;
    } else if (v.phase === "vote") {
      bottom = `<div class="stack" style="gap:10px;"><div class="eyebrow" style="text-align:center;">Tap the consensus nominee (+${units} ${unitWord(units)})</div><div class="pick-grid">${state.players.map(p => `<button class="btn" data-vpick="${p.id}" style="flex-direction:column;gap:2px;"><span>${esc(p.name)}</span>${p.immunity > 0 ? `<span style="font-size:11px;color:var(--success);font-weight:600;">${p.immunity} Grace Pass</span>` : ""}</button>`).join("")}</div></div>`;
    } else if (v.phase === "done" && chosen) {
      bottom = `<div class="outcome-box anim-pop"><div class="eyebrow" style="color:var(--success);">Consensus Logged</div><div style="font-size:19px;font-weight:800;">${esc(chosen.name)} takes ${v.awardedUnits} ${unitWord(v.awardedUnits)}.</div><button id="v-new" class="btn btn-sm">Another Prompt</button></div>`;
    }
    return `
      <div class="card stage-card">
        <div class="row-between"><span class="eyebrow" style="color:var(--c1);">Peer Recognition</span><span style="font-size:12px;color:var(--ink-muted);">Stake: <strong class="mono" style="color:var(--ink);">${units} ${unitWord(units)}</strong></span></div>
        <div style="text-align:center;margin:auto 0;padding:12px 0;">
          <div class="eyebrow" style="margin-bottom:10px;">On three, point toward the guest who is…</div>
          <h2 class="serif">${esc(v.prompt)}</h2>
        </div>
        ${bottom}
      </div>
    `;
  }

  function renderReflex() {
    const r = state.reflex;
    const p1 = getPlayer(r.p1Id), p2 = getPlayer(r.p2Id);
    const parMs = getFormality().parMs;
    const units = r.phase === "result" ? r.awardedUnits : calcUnits(1);
    let body = "";
    if (r.phase === "idle") {
      body = `
        <div class="stack center" style="padding:18px 0;">
          <p class="subtitle" style="max-width:420px;margin:0;">${r.mode === "duel"
            ? `<strong style="color:var(--ink);">${esc(p1.name)}</strong> vs <strong style="color:var(--ink);">${esc(p2.name)}</strong>. Wait for green, then tap first.`
            : `<strong style="color:var(--ink);">${esc(p1.name)}</strong> must react under <strong class="mono" style="color:var(--ink);">${parMs} ms</strong>.`}</p>
          <div class="row center"><button id="r-swap" class="btn">Shuffle Guests</button><button id="r-start" class="btn btn-primary">Begin Verification</button></div>
        </div>
      `;
    } else if (r.phase === "waiting" || r.phase === "go") {
      const hint = r.phase === "go" ? "NOW! TAP!" : "Hold still… wait for green";
      body = r.mode === "duel"
        ? `<div class="reflex-grid duel"><button class="reflex-pad ${r.phase}" data-rtap="p1"><span class="eyebrow" style="color:inherit;opacity:0.8;">Tap Pad A</span><span class="who">${esc(p1.name)}</span><span class="hint">${hint}</span></button><button class="reflex-pad ${r.phase}" data-rtap="p2"><span class="eyebrow" style="color:inherit;opacity:0.8;">Tap Pad B</span><span class="who">${esc(p2.name)}</span><span class="hint">${hint}</span></button></div>`
        : `<button class="reflex-pad ${r.phase}" style="width:100%;min-height:190px;" data-rtap="p1"><span class="eyebrow" style="color:inherit;opacity:0.8;">${esc(p1.name)} · Par ${parMs} ms</span><span class="who">${r.phase === "go" ? "TAP NOW" : "HOLD…"}</span><span class="hint">${hint}</span></button>`;
    } else {
      body = `<div class="outcome-box anim-pop"><div class="eyebrow" style="color:var(--primary);">Result Recorded</div><div style="font-size:22px;font-weight:800;">${esc(r.resultText)}</div><p class="subtitle" style="margin:0;">${esc(r.subText)}</p><div class="row center"><button id="r-start" class="btn btn-primary btn-sm">Run Again</button><button id="r-swap" class="btn btn-sm">New Pairing</button></div></div>`;
    }
    return `
      <div class="card stage-card">
        <div class="row-between">
          <span class="eyebrow" style="color:var(--c2);">Reflex Verification</span>
          <div class="seg">
            <button data-rmode="duel" class="${r.mode === "duel" ? "active" : ""}">Duel</button>
            <button data-rmode="solo" class="${r.mode === "solo" ? "active" : ""}">Solo</button>
          </div>
        </div>
        <div style="margin:auto 0;">${body}</div>
        <div class="row-between divider-top" style="font-size:12px;color:var(--ink-muted);"><span>False starts incur 2× adjustment</span><span class="mono">Stake: ${units} ${unitWord(units)}</span></div>
      </div>
    `;
  }

  function renderBylaws() {
    const b = state.bylaws, cand = b.candidate || pickUniqueBylaw(), full = state.activeBylaws.length >= 3;
    let bottom = "";
    if (b.enacted) {
      bottom = `<div class="outcome-box success anim-pop"><div class="eyebrow" style="color:var(--success);">Entered Into House Record</div><div style="font-size:13.5px;">Log slips anytime from the Bylaws button at the top.</div><button id="b-draw" class="btn btn-sm">Draft Another</button></div>`;
    } else if (full && b.replacing) {
      bottom = `<div class="stack" style="gap:8px;"><div class="eyebrow" style="text-align:center;">Choose an active bylaw to replace:</div>${state.activeBylaws.map((l, i) => `<button class="btn" style="text-align:left;justify-content:flex-start;flex-direction:column;align-items:flex-start;gap:2px;" data-brep="${i}"><strong>Replace: ${esc(l.title)}</strong><span style="font-size:12px;font-weight:400;color:var(--ink-muted);">${esc(l.rule)}</span></button>`).join("")}</div>`;
    } else {
      bottom = `<div class="row center"><button id="b-enact" class="btn btn-primary">${full ? "Replace an Active Bylaw" : "Enact Bylaw"}</button><button id="b-draw" class="btn">Draw Another</button></div>`;
    }
    return `
      <div class="card stage-card">
        <div class="row-between"><span class="eyebrow" style="color:var(--c3);">Standing Bylaws</span><span class="mono" style="font-size:12px;color:var(--ink-muted);">${state.activeBylaws.length}/3 Active</span></div>
        <div style="text-align:center;margin:auto 0;padding:12px 0;" class="stack">
          <div class="eyebrow">Proposed House Decree</div>
          <h2 class="serif">${esc(cand.title)}</h2>
          <p class="subtitle" style="max-width:480px;margin:0 auto;">${esc(cand.rule)}</p>
        </div>
        ${bottom}
      </div>
    `;
  }

  function renderCards() {
    const c = state.cards, card = c.current, isRed = card && card.suit.color === "red", cls = isRed ? "suit-red" : "suit-dark";
    const hist = c.history.slice(-6).reverse().map(cd => `<span class="hist-chip mono ${cd.suit.color === "red" ? "suit-red" : "suit-dark"}">${cd.rank.label}${cd.suit.symbol}</span>`).join("");
    let controls = "";
    if (c.lastOutcome && c.lastOutcome.canDelegate && !c.delegated) {
      controls = `<div class="outcome-box success anim-pop"><div class="eyebrow" style="color:var(--success);">Streak of ${c.streak} — Pass the Honor!</div><div style="font-size:13px;color:var(--ink-muted);">Assign ${c.lastOutcome.units} ${unitWord(c.lastOutcome.units)} to any guest:</div><div class="row center">${state.players.map(p => `<button class="btn btn-sm" data-cdeleg="${p.id}">${esc(p.name)}</button>`).join("")}</div></div>`;
    } else {
      controls = `
        <div class="stack center" style="gap:10px;">
          <div class="seg">
            <button data-cmode="hl" class="${c.guessType === "hl" ? "active" : ""}">Higher / Lower</button>
            <button data-cmode="color" class="${c.guessType === "color" ? "active" : ""}">Red / Black</button>
          </div>
          <div class="row center" style="width:100%;">
            ${c.guessType === "hl"
              ? `<button class="btn" style="flex:1;min-width:92px;" data-cguess="lower">↓ Lower</button><button class="btn" data-cguess="same">Match</button><button class="btn" style="flex:1;min-width:92px;" data-cguess="higher">↑ Higher</button>`
              : `<button class="btn suit-red" style="flex:1;min-width:120px;" data-cguess="red">♥ ♦ Red</button><button class="btn suit-dark" style="flex:1;min-width:120px;" data-cguess="dark">♠ ♣ Black</button>`}
          </div>
        </div>`;
    }
    return `
      <div class="card stage-card">
        <div class="row-between"><span class="eyebrow" style="color:var(--c4);">Probability Call</span><div class="mono" style="font-size:12px;color:var(--ink-muted);">Streak: <strong style="color:var(--ink);">${c.streak}</strong> · Deck: <strong style="color:var(--ink);">${c.deck.length}</strong></div></div>
        <div class="stack center" style="margin:auto 0;gap:12px;">
          <div class="playing-card ${c.lastOutcome ? "anim-flip" : ""}">
            <div class="corner mono ${cls}"><span>${card.rank.label}</span><span>${card.suit.symbol}</span></div>
            <div class="center-suit ${cls}">${card.suit.symbol}</div>
            <div class="corner bottom mono ${cls}"><span>${card.rank.label}</span><span>${card.suit.symbol}</span></div>
          </div>
          <div style="font-size:13.5px;font-weight:700;color:${c.lastOutcome ? (c.lastOutcome.ok ? "var(--success)" : "var(--danger)") : "var(--ink-muted)"};">${c.lastOutcome ? esc(c.lastOutcome.msg) : `Caller: ${esc(currentPlayer().name)} · Ace is high`}</div>
        </div>
        ${controls}
        <div class="row-between divider-top"><div class="row" style="gap:5px;"><span style="font-size:12px;color:var(--ink-muted);">Recent:</span>${hist}</div><button id="c-pass" class="btn-ghost" style="font-size:12.5px;">Pass deck →</button></div>
      </div>
    `;
  }

  function renderTimed() {
    const t = state.timed, p = currentPlayer(), r = 48, circ = 2 * Math.PI * r;
    const offset = circ * (1 - Math.max(0, Math.min(1, t.remainingMs / t.totalMs)));
    const ringColor = t.remainingMs <= 1600 && t.phase === "running" ? "var(--danger)" : "var(--c5)";
    let bottom = "";
    if (t.phase === "ready") bottom = `<div class="row center"><button id="t-start" class="btn btn-primary">Start ${Math.round(t.totalMs / 1000)}s Clock</button><button id="t-new" class="btn">New Prompt</button></div>`;
    else if (t.phase === "running") bottom = `<div class="row center"><button id="t-pass" class="btn btn-success">✓ Composed (Got 3!)</button><button id="t-fail" class="btn btn-danger-outline">Fumbled</button></div>`;
    else if (t.phase === "done") bottom = `<div class="stack center" style="gap:10px;"><div class="eyebrow" style="color:var(--danger);">Time Elapsed — Did ${esc(p.name)} manage three?</div><div class="row center"><button id="t-pass" class="btn btn-success">✓ Passed</button><button id="t-fail" class="btn btn-danger">Fumbled (+${t.units})</button></div></div>`;
    else if (t.phase === "resolved") {
      bottom = t.passed
        ? `<div class="outcome-box success anim-pop"><div class="eyebrow" style="color:var(--success);">Graceful Delivery</div><div style="font-size:13.5px;font-weight:600;">${esc(t.outcomeText)}</div><div class="row center">${state.players.filter(x => x.id !== p.id).map(x => `<button class="btn btn-sm" data-tassign="${x.id}">${esc(x.name)} (+${t.units})</button>`).join("")}</div></div>`
        : `<div class="outcome-box anim-pop"><div style="font-size:14px;font-weight:700;">${esc(t.outcomeText)}</div><button id="t-new" class="btn btn-sm">Another Prompt</button></div>`;
    }
    return `
      <div class="card stage-card">
        <div class="row-between"><span class="eyebrow" style="color:var(--c5);">Verbal Composure</span><span style="font-size:12px;color:var(--ink-muted);">Speaker: <strong style="color:var(--ink);">${esc(p.name)}</strong></span></div>
        <div class="stack center" style="margin:auto 0;gap:16px;">
          <h2 class="serif" style="max-width:460px;">${esc(t.prompt)}</h2>
          <div class="timer-wrap">
            <svg viewBox="0 0 112 112">
              <circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--line)" stroke-width="8" />
              <circle id="t-arc" cx="56" cy="56" r="${r}" fill="none" stroke="${ringColor}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
            </svg>
            <span id="t-secs" class="secs mono">${(t.remainingMs / 1000).toFixed(1)}s</span>
          </div>
        </div>
        ${bottom}
      </div>
    `;
  }

  function renderDebate() {
    const d = state.debate, p = d.prompt, total = d.votesA + d.votesB;
    const pctA = total > 0 ? Math.round((d.votesA / total) * 100) : 50;
    const pctB = 100 - pctA, units = calcUnits(1), isTie = total > 0 && d.votesA === d.votesB;
    const minoritySide = d.votesA > d.votesB ? p.b : p.a;
    let bottom = "";
    if (d.phase === "vote") {
      bottom = `<div class="row center"><button id="d-lock" class="btn btn-primary" ${total === 0 ? "disabled" : ""}>Reveal Verdict (${total})</button><button id="d-new" class="btn">Skip Topic</button></div>`;
    } else {
      bottom = `<div class="outcome-box anim-pop" style="width:100%;">
        <div style="width:100%;" class="stack">
          <div class="row-between mono" style="font-size:12px;font-weight:700;"><span>${pctA}%</span><span>${pctB}%</span></div>
          <div class="split-bar"><div style="width:${pctA}%;background:var(--c6);transition:width .4s;"></div><div style="width:${pctB}%;background:var(--c2);transition:width .4s;"></div></div>
        </div>
        <div style="font-size:15px;font-weight:800;">${isTie ? "Deadlock! Whole table takes 1 unit." : `Minority ("${esc(minoritySide)}") takes ${units} ${unitWord(units)}.`}</div>
        ${!d.loggedMinority
          ? (isTie
            ? `<button id="d-tie" class="btn btn-primary btn-sm">Log +1 for Whole Table</button>`
            : `<div class="stack center" style="gap:8px;"><div style="font-size:12px;color:var(--ink-muted);">Tap guests in the minority:</div><div class="row center">${state.players.map(pl => {
                const sel = d.selectedMinority.includes(pl.id);
                return `<button class="btn btn-sm ${sel ? "btn-primary" : ""}" data-dtog="${pl.id}">${esc(pl.name)}</button>`;
              }).join("")}</div><button id="d-log" class="btn btn-primary btn-sm" ${d.selectedMinority.length === 0 ? "disabled" : ""}>Log Selected</button></div>`)
          : `<div style="font-size:12.5px;font-weight:700;color:var(--success);">Etiquette adjustment recorded.</div>`}
      </div>`;
    }
    return `
      <div class="card stage-card">
        <div class="row-between"><span class="eyebrow" style="color:var(--c6);">Consensus Audit</span><span style="font-size:12px;color:var(--ink-muted);">${esc(p.topic)}</span></div>
        <div class="debate-grid" style="margin:auto 0;">
          <div class="debate-side"><span class="eyebrow" style="color:var(--c6);">Position A</span><div class="label">${esc(p.a)}</div><div class="row"><button class="vote-btn" data-vote="a-" ${d.phase !== "vote" || d.votesA === 0 ? "disabled" : ""}>−</button><span class="vote-num mono">${d.votesA}</span><button class="vote-btn" data-vote="a+" ${d.phase !== "vote" ? "disabled" : ""}>+</button></div></div>
          <div class="debate-side"><span class="eyebrow" style="color:var(--c2);">Position B</span><div class="label">${esc(p.b)}</div><div class="row"><button class="vote-btn" data-vote="b-" ${d.phase !== "vote" || d.votesB === 0 ? "disabled" : ""}>−</button><span class="vote-num mono">${d.votesB}</span><button class="vote-btn" data-vote="b+" ${d.phase !== "vote" ? "disabled" : ""}>+</button></div></div>
        </div>
        ${bottom}
      </div>
    `;
  }

  function renderWheel() {
    const w = state.wheel, slice = w.resultSlice, n = WHEEL_SLICES.length, cx = 160, cy = 160, r = 148, seg = (2 * Math.PI) / n;
    const paths = WHEEL_SLICES.map((s, i) => {
      const a0 = i * seg - Math.PI / 2, a1 = (i + 1) * seg - Math.PI / 2, mid = (a0 + a1) / 2;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const fill = i % 2 === 0 ? `color-mix(in srgb, ${s.color} 16%, var(--surface))` : `color-mix(in srgb, ${s.color} 8%, var(--surface-alt))`;
      return `<g><path d="M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z" fill="${fill}" stroke="var(--line)" stroke-width="1.5" /><circle cx="${(cx + 134 * Math.cos(mid)).toFixed(1)}" cy="${(cy + 134 * Math.sin(mid)).toFixed(1)}" r="4.5" fill="${s.color}" /><text x="${cx + 88}" y="${cy}" fill="var(--ink)" font-size="12.5" font-weight="700" text-anchor="middle" dominant-baseline="middle" transform="rotate(${((mid * 180) / Math.PI).toFixed(2)} ${cx} ${cy})">${esc(s.label)}</text></g>`;
    }).join("");

    let bottom = "";
    if (slice && !w.spinning) {
      let act = "";
      if (!w.resolved) {
        if (slice.action === "toast") act = `<button id="w-apply" class="btn btn-primary btn-sm">Apply Table Toast (+1 All)</button>`;
        else if (slice.action === "double") act = `<button id="w-apply" class="btn btn-primary btn-sm">Arm 2× Stakes</button>`;
        else if (slice.action === "immunity") act = `<button id="w-apply" class="btn btn-primary btn-sm">Grant to ${esc(currentPlayer().name)}</button>`;
        else if (slice.action === "delegate") act = `<div class="row center">${state.players.map(p => `<button class="btn btn-sm" data-wdeleg="${p.id}">${esc(p.name)} (+2)</button>`).join("")}</div>`;
        else act = `<button id="w-launch" class="btn btn-primary btn-sm">Open ${esc(slice.label)} →</button>`;
      } else {
        act = `<div class="stack center" style="gap:8px;"><div style="font-size:12.5px;font-weight:700;color:var(--success);">Outcome applied!</div><button id="w-spin" class="btn btn-sm">Spin Again</button></div>`;
      }
      bottom = `<div class="outcome-box anim-pop"><div class="eyebrow" style="color:${slice.color};">${esc(slice.label)}</div><div style="font-size:13.5px;font-weight:600;">${esc(slice.detail)}</div>${act}</div>`;
    } else {
      bottom = `<div style="text-align:center;"><button id="w-spin" class="btn btn-primary" ${w.spinning ? "disabled" : ""}>${w.spinning ? "Tray in motion…" : "Spin the Rotating Tray"}</button></div>`;
    }

    return `
      <div class="card stage-card">
        <div class="row-between"><span class="eyebrow" style="color:var(--primary);">The Rotating Tray</span><span style="font-size:12px;color:var(--ink-muted);">Caller: <strong style="color:var(--ink);">${esc(currentPlayer().name)}</strong></span></div>
        <div class="wheel-wrap" style="margin:auto;">
          <div class="wheel-pointer"></div>
          <div id="wheel-rotor" class="wheel-rotor" style="transform: rotate(${w.rotation.toFixed(2)}deg)">
            <svg viewBox="0 0 320 320" width="100%" height="100%"><circle cx="160" cy="160" r="154" fill="var(--surface)" stroke="var(--line)" stroke-width="2" />${paths}</svg>
          </div>
          <div class="wheel-hub"><div class="wheel-hub-inner"><div class="wheel-hub-dot"></div></div></div>
        </div>
        ${bottom}
      </div>
    `;
  }

  /* ------------------------------------------------------------------
     DRAWERS
  ------------------------------------------------------------------ */

  function renderDrawer() {
    const root = document.getElementById("drawer-root");
    if (!state.drawer) { root.className = "hidden"; root.innerHTML = ""; return; }
    let title = "", body = "";

    if (state.drawer === "install") {
      title = "Install Table Manners on Your Phone";
      body = `
        <div class="stack" style="gap:14px;">
          <div class="row" style="gap:12px;flex-wrap:nowrap;">
            <img src="./icon-192.png" alt="App icon" class="brand-icon" />
            <div style="font-size:13.5px;color:var(--ink-muted);line-height:1.4;">Once added to your home screen, <strong style="color:var(--ink);">Table Manners</strong> launches full-screen without browser bars and works offline.</div>
          </div>
          ${deferredInstallPrompt ? `<button id="drawer-native-install" class="btn btn-primary btn-block">Install App Now</button>` : ""}
          <div class="ledger-box" style="padding:12px 14px;">
            <div class="eyebrow" style="margin-bottom:8px;">iPhone / iPad (Safari)</div>
            <ol class="step-list">
              <li>Tap the <strong>Share</strong> button at the bottom of Safari.</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>Tap <strong>Add</strong> in the top-right corner.</li>
            </ol>
          </div>
          <div class="ledger-box" style="padding:12px 14px;">
            <div class="eyebrow" style="margin-bottom:8px;">Android (Chrome)</div>
            <ol class="step-list">
              <li>Tap the <strong>three-dot menu (⋮)</strong> in the top corner.</li>
              <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
              <li>Confirm <strong>Install</strong> to place it in your app drawer.</li>
            </ol>
          </div>
          ${!isIos() && !deferredInstallPrompt ? `<div style="font-size:12px;color:var(--ink-muted);text-align:center;">Tip: Open this link directly in Safari (iOS) or Chrome (Android) to install.</div>` : ""}
        </div>`;
    } else if (state.drawer === "ledger") {
      title = "Hydration Ledger";
      const sorted = state.players.slice().sort((a, b) => b.units - a.units);
      body = `
        <div class="ledger-box">
          ${sorted.map((p, i) => `
            <div class="ledger-row">
              <div class="row" style="gap:10px;min-width:0;flex-wrap:nowrap;">
                <span class="mono" style="color:var(--ink-muted);font-size:12px;">${i + 1}.</span>
                <div style="min-width:0;"><div style="font-weight:700;font-size:14px;">${esc(p.name)}</div><div style="font-size:12px;color:var(--ink-muted);">${p.infractions} ${p.infractions === 1 ? "slip" : "slips"}${p.immunity ? ` · ${p.immunity} Grace` : ""}</div></div>
              </div>
              <div class="row" style="flex-wrap:nowrap;gap:6px;">
                <button class="vote-btn" style="width:32px;height:32px;font-size:16px;" data-ladj="${p.id}:-1">−</button>
                <span class="mono" style="min-width:26px;text-align:center;font-weight:800;">${p.units}</span>
                <button class="vote-btn" style="width:32px;height:32px;font-size:16px;" data-ladj="${p.id}:1">+</button>
              </div>
            </div>`).join("")}
        </div>
        <div class="stack" style="gap:6px;">
          <div class="eyebrow">Recent Record</div>
          <div class="ledger-box">${state.history.length ? state.history.slice(0, 10).map(e => `<div class="ledger-row" style="font-size:12.5px;"><span>${esc(e.text)}</span><span class="mono" style="color:var(--ink-muted);">R${e.round}</span></div>`).join("") : `<div style="padding:10px 0;font-size:12.5px;color:var(--ink-muted);">No assessments logged yet.</div>`}</div>
        </div>
        <div class="row-between divider-top"><span style="font-size:12px;color:var(--ink-muted);">Start fresh anytime.</span><button id="l-reset" class="btn btn-sm ${state.confirmResetLedger ? "btn-danger" : "btn-danger-outline"}">${state.confirmResetLedger ? "Confirm Reset" : "Reset Totals"}</button></div>
      `;
    } else if (state.drawer === "bylaws") {
      title = "Active Standing Bylaws";
      body = state.activeBylaws.length === 0
        ? `<div class="stack center" style="padding:20px 0;"><p class="subtitle">No house bylaws are currently in force.</p><button class="btn btn-primary btn-sm" data-jump="bylaws">Draft a Standing Bylaw</button></div>`
        : state.activeBylaws.map((l, i) => `
          <div class="ledger-box" style="padding:12px;">
            <div class="row-between" style="align-items:flex-start;">
              <div><strong>${esc(l.title)}</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:3px;line-height:1.4;">${esc(l.rule)}</div></div>
              <button class="btn-ghost" style="font-size:12px;color:var(--danger);" data-brepeal="${i}">Repeal</button>
            </div>
            <div class="row divider-top" style="margin-top:10px;padding-top:10px;">
              <span style="font-size:12px;color:var(--ink-muted);">Log slip (+1):</span>
              ${state.players.map(p => `<button class="btn btn-sm" data-bslip="${p.id}:${i}">${esc(p.name)}</button>`).join("")}
            </div>
          </div>`).join("");
    } else if (state.drawer === "modules") {
      title = "Switch Assessment";
      body = `
        <div class="mod-grid" style="grid-template-columns:1fr 1fr;">
          ${MODULES.map(m => `<button class="mod-tile" style="${m.id === state.activeModule ? "border-color:var(--primary);" : ""}" data-jump="${m.id}"><div class="row" style="gap:6px;flex-wrap:nowrap;"><span class="dot" style="background:${m.accent}"></span><span class="name">${esc(m.name)}</span></div><span class="desc">${esc(m.desc)}</span></button>`).join("")}
        </div>
        <div class="row-between divider-top"><span style="font-size:12.5px;color:var(--ink-muted);">Auto-rotate all 7 modules</span><button id="mix-toggle" class="btn btn-sm ${state.playlistMode ? "btn-primary" : ""}">${state.playlistMode ? "Mixed: ON" : "Mixed: OFF"}</button></div>
      `;
    }

    root.className = "drawer-layer";
    root.innerHTML = `<div class="backdrop" id="d-backdrop"></div><div class="sheet anim-pop"><div class="row-between" style="padding-bottom:8px;border-bottom:1px solid var(--line);"><strong style="font-size:16px;">${esc(title)}</strong><button id="d-close" class="btn btn-icon" style="width:34px;min-height:34px;border-radius:999px;">×</button></div>${body}</div>`;
    const close = () => { state.drawer = null; state.confirmResetLedger = false; renderDrawer(); };
    document.getElementById("d-backdrop").onclick = close;
    document.getElementById("d-close").onclick = close;

    const nativeInst = document.getElementById("drawer-native-install");
    if (nativeInst && deferredInstallPrompt) {
      nativeInst.onclick = async () => {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        close();
      };
    }
    root.querySelectorAll("[data-ladj]").forEach(b => b.onclick = () => {
      const [id, d] = b.getAttribute("data-ladj").split(":");
      const p = getPlayer(id); if (p) p.units = Math.max(0, p.units + Number(d));
      saveState(); sfx.tap(); renderDrawer();
      const top = document.querySelector("#ledger-btn span");
      if (top) top.textContent = String(state.players.reduce((s, x) => s + x.units, 0));
    });
    const rst = document.getElementById("l-reset");
    if (rst) rst.onclick = () => {
      if (!state.confirmResetLedger) { state.confirmResetLedger = true; renderDrawer(); return; }
      state.players.forEach(p => { p.units = 0; p.infractions = 0; p.immunity = 0; });
      state.history = []; state.lastUndo = null; state.activeBylaws = []; state.doubleNext = false; state.confirmResetLedger = false;
      saveState(); showToast("Evening ledger cleared."); render();
    };
    root.querySelectorAll("[data-brepeal]").forEach(b => b.onclick = () => {
      const r = state.activeBylaws.splice(Number(b.getAttribute("data-brepeal")), 1)[0];
      if (r) showToast(`Repealed "${r.title}".`); sfx.tap(); render();
    });
    root.querySelectorAll("[data-bslip]").forEach(b => b.onclick = () => {
      const [pid, idx] = b.getAttribute("data-bslip").split(":");
      const l = state.activeBylaws[Number(idx)];
      if (!useImmunity(pid, 1)) {
        const p = addUnits(pid, 1, l ? `Bylaw: ${l.title}` : "Bylaw slip", true);
        sfx.bad(); if (p) showToast(`${p.name}: +1 unit.`, true);
      }
      render();
    });
    root.querySelectorAll("[data-jump]").forEach(b => b.onclick = () => {
      state.drawer = null; state.view = "play"; setupModule(b.getAttribute("data-jump")); sfx.tap(); render();
    });
    const mix = document.getElementById("mix-toggle");
    if (mix) mix.onclick = () => { state.playlistMode = !state.playlistMode; sfx.tap(); render(); };
  }

  /* ------------------------------------------------------------------
     EVENTS
  ------------------------------------------------------------------ */

  function bindEvents() {
    const soundBtn = document.getElementById("sound-btn");
    if (soundBtn) soundBtn.onclick = () => { state.soundOn = !state.soundOn; saveState(); if (state.soundOn) sfx.pip(); render(); };
    const themeBtn = document.getElementById("theme-btn");
    if (themeBtn) themeBtn.onclick = () => {
      const curDark = document.documentElement.getAttribute("data-theme") === "dark" || (!document.documentElement.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
      state.theme = curDark ? "light" : "dark"; applyTheme(state.theme); saveState(); sfx.tap(); render();
    };
    const ledgerBtn = document.getElementById("ledger-btn");
    if (ledgerBtn) ledgerBtn.onclick = () => { state.drawer = "ledger"; sfx.tap(); renderDrawer(); };

    if (state.view === "lobby") {
      const instBtn = document.getElementById("install-app-btn");
      if (instBtn) instBtn.onclick = async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          await deferredInstallPrompt.userChoice;
          deferredInstallPrompt = null;
          render();
        } else {
          state.drawer = "install"; sfx.tap(); renderDrawer();
        }
      };
      const form = document.getElementById("guest-form");
      if (form) form.onsubmit = e => {
        e.preventDefault();
        const inp = document.getElementById("guest-input"), name = (inp.value || "").trim().slice(0, 18);
        if (!name || state.players.length >= 12) return;
        if (state.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return showToast("Already seated.");
        state.players.push({ id: uid("p"), name, units: 0, infractions: 0, immunity: 0 });
        saveState(); sfx.tap(); render();
        const nx = document.getElementById("guest-input"); if (nx) nx.focus();
      };
      document.querySelectorAll("[data-remove]").forEach(b => b.onclick = () => {
        state.players = state.players.filter(p => p.id !== b.getAttribute("data-remove")); saveState(); sfx.tap(); render();
      });
      const seed = document.getElementById("seed-btn");
      if (seed) seed.onclick = () => { state.players = SAMPLE_GUESTS.map(n => ({ id: uid("p"), name: n, units: 0, infractions: 0, immunity: 0 })); saveState(); sfx.tap(); render(); };
      const clr = document.getElementById("clear-btn");
      if (clr) clr.onclick = () => { state.players = []; saveState(); sfx.tap(); render(); };
      document.querySelectorAll("[data-formality]").forEach(b => b.onclick = () => { state.formality = b.getAttribute("data-formality"); saveState(); sfx.tap(); render(); });
      const st = document.getElementById("start-btn");
      if (st) st.onclick = startEvening;
      document.querySelectorAll("[data-launch]").forEach(b => b.onclick = () => startSingleModule(b.getAttribute("data-launch")));
      return;
    }

    document.getElementById("lobby-btn").onclick = () => { clearAllTimers(); state.view = "lobby"; sfx.tap(); render(); };
    document.getElementById("switch-btn").onclick = () => { state.drawer = "modules"; sfx.tap(); renderDrawer(); };
    document.getElementById("bylaws-btn").onclick = () => { state.drawer = "bylaws"; sfx.tap(); renderDrawer(); };
    const strip = document.getElementById("bylaw-strip"); if (strip) strip.onclick = () => { state.drawer = "bylaws"; sfx.tap(); renderDrawer(); };
    document.getElementById("next-btn").onclick = () => advanceRound();
    const awake = document.getElementById("awake-btn"); if (awake) awake.onclick = toggleWakeLock;
    const undo = document.getElementById("undo-btn"); if (undo) undo.onclick = undoLastUnit;

    if (state.activeModule === "verdict") {
      const c = document.getElementById("v-count");
      if (c) c.onclick = () => {
        state.verdict.phase = "counting"; state.verdict.count = 3; sfx.pip(); render();
        countdownInterval = setInterval(() => {
          state.verdict.count -= 1;
          if (state.verdict.count > 0) { sfx.pip(); render(); }
          else if (state.verdict.count === 0) { sfx.go(); render(); }
          else { clearInterval(countdownInterval); countdownInterval = null; state.verdict.phase = "vote"; render(); }
        }, 720);
      };
      const sk = document.getElementById("v-skip"); if (sk) sk.onclick = () => { state.verdict.phase = "vote"; sfx.tap(); render(); };
      document.querySelectorAll("[data-vpick]").forEach(b => b.onclick = () => {
        const pid = b.getAttribute("data-vpick"), u = calcUnits(1); consumeDoubleStake();
        state.verdict.chosenId = pid; state.verdict.awardedUnits = u; state.verdict.phase = "done";
        if (!useImmunity(pid, u)) { const p = addUnits(pid, u, "Peer Recognition"); sfx.chime(); if (p) showToast(`${p.name}: +${u} ${unitWord(u)}.`, true); }
        render();
      });
      const nw = document.getElementById("v-new"); if (nw) nw.onclick = () => { setupModule("verdict"); sfx.tap(); render(); };
    } else if (state.activeModule === "reflex") {
      document.querySelectorAll("[data-rmode]").forEach(b => b.onclick = () => { clearAllTimers(); state.reflex.mode = b.getAttribute("data-rmode"); state.reflex.phase = "idle"; sfx.tap(); render(); });
      const sw = document.getElementById("r-swap"); if (sw) sw.onclick = () => { clearAllTimers(); const sh = shuffle(state.players); state.reflex.p1Id = sh[0].id; state.reflex.p2Id = (sh[1] || sh[0]).id; state.reflex.phase = "idle"; sfx.tap(); render(); };
      const st = document.getElementById("r-start"); if (st) st.onclick = () => {
        clearAllTimers(); state.reflex.phase = "waiting"; render();
        reflexTimeout = setTimeout(() => { state.reflex.phase = "go"; state.reflex.goAt = performance.now(); sfx.go(); render(); }, 1500 + Math.random() * 2500);
      };
      document.querySelectorAll("[data-rtap]").forEach(pad => pad.onpointerdown = e => {
        e.preventDefault();
        const side = pad.getAttribute("data-rtap"), r = state.reflex, p1 = getPlayer(r.p1Id), p2 = getPlayer(r.p2Id), par = getFormality().parMs;
        if (r.phase === "waiting") {
          clearAllTimers(); const off = side === "p1" ? p1 : p2, u = calcUnits(2); consumeDoubleStake();
          r.phase = "result"; r.awardedUnits = u; r.resultText = `${off.name} jumped early!`; r.subText = `False start costs ${u} ${unitWord(u)}.`;
          if (!useImmunity(off.id, u)) { addUnits(off.id, u, "Reflex false start"); sfx.bad(); showToast(`${off.name}: +${u} (false start)`, true); }
          render();
        } else if (r.phase === "go") {
          const ms = Math.round(performance.now() - r.goAt), u = calcUnits(1); consumeDoubleStake();
          r.phase = "result"; r.awardedUnits = u;
          if (r.mode === "duel") {
            const win = side === "p1" ? p1 : p2, lose = side === "p1" ? p2 : p1;
            r.resultText = `${win.name} wins in ${ms} ms!`; r.subText = `${lose.name} takes ${u} ${unitWord(u)} for recalibration.`;
            if (!useImmunity(lose.id, u)) { addUnits(lose.id, u, `Duel vs ${win.name}`); sfx.good(); showToast(`${win.name} wins! ${lose.name} +${u}.`, true); }
          } else if (ms <= par) {
            p1.immunity += 1; saveState(); logEvent(`${p1.name} beat reflex par (${ms} ms) — earned 1 Grace Pass`);
            r.resultText = `${ms} ms — Superb poise!`; r.subText = `${p1.name} earned 1 Grace Pass.`; sfx.good(); showToast(`${p1.name} earned a Grace Pass!`);
          } else {
            r.resultText = `${ms} ms — Slightly tardy`; r.subText = `Par was ${par} ms. ${p1.name} takes ${u} ${unitWord(u)}.`;
            if (!useImmunity(p1.id, u)) { addUnits(p1.id, u, `Reflex (${ms} ms)`); sfx.bad(); showToast(`${p1.name}: +${u}.`, true); }
          }
          render();
        }
      });
    } else if (state.activeModule === "bylaws") {
      const dr = document.getElementById("b-draw"); if (dr) dr.onclick = () => { state.bylaws.candidate = pickUniqueBylaw(); state.bylaws.enacted = false; state.bylaws.replacing = false; sfx.flip(); render(); };
      const en = document.getElementById("b-enact"); if (en) en.onclick = () => {
        if (state.activeBylaws.length >= 3) { state.bylaws.replacing = true; sfx.tap(); render(); return; }
        state.activeBylaws.push(state.bylaws.candidate); state.bylaws.enacted = true; logEvent(`Bylaw enacted: "${state.bylaws.candidate.title}"`);
        sfx.chime(); showToast(`Enacted "${state.bylaws.candidate.title}".`); render();
      };
      document.querySelectorAll("[data-brep]").forEach(b => b.onclick = () => {
        state.activeBylaws[Number(b.getAttribute("data-brep"))] = state.bylaws.candidate; state.bylaws.enacted = true; state.bylaws.replacing = false;
        logEvent(`Bylaw replaced: "${state.bylaws.candidate.title}"`); sfx.chime(); render();
      });
    } else if (state.activeModule === "cards") {
      document.querySelectorAll("[data-cmode]").forEach(b => b.onclick = () => { state.cards.guessType = b.getAttribute("data-cmode"); sfx.tap(); render(); });
      document.querySelectorAll("[data-cguess]").forEach(b => b.onclick = () => {
        const g = b.getAttribute("data-cguess"), c = state.cards;
        if (!c.deck.length) { c.deck = makeDeck(); showToast("Deck reshuffled."); }
        const prev = c.current, next = c.deck.pop(); c.current = next; c.history.push(next); sfx.flip();
        let ok = false, exact = false;
        if (g === "higher") ok = next.rank.value > prev.rank.value;
        else if (g === "lower") ok = next.rank.value < prev.rank.value;
        else if (g === "same") { ok = next.rank.value === prev.rank.value; exact = ok; }
        else if (g === "red") ok = next.suit.color === "red";
        else if (g === "dark") ok = next.suit.color === "dark";
        const p = currentPlayer();
        if (ok) {
          c.streak += exact ? 2 : 1;
          c.delegated = false;
          c.lastOutcome = { ok: true, canDelegate: c.streak >= 3, units: calcUnits(exact ? 3 : 2), msg: exact ? `Exact match! Streak: ${c.streak}` : `Spot on! Streak: ${c.streak}` };
          if (c.streak >= 3) sfx.good();
        } else {
          const pen = Math.min(4, Math.max(1, calcUnits(1) + Math.floor(c.streak / 2))); consumeDoubleStake();
          c.streak = 0; c.lastOutcome = { ok: false, canDelegate: false, units: pen, msg: `Missed — ${p.name} takes ${pen} ${unitWord(pen)}.` };
          if (!useImmunity(p.id, pen)) { addUnits(p.id, pen, "Probability Call"); sfx.bad(); showToast(`${p.name}: +${pen}.`, true); }
        }
        render();
      });
      document.querySelectorAll("[data-cdeleg]").forEach(b => b.onclick = () => {
        const tid = b.getAttribute("data-cdeleg"), u = state.cards.lastOutcome ? state.cards.lastOutcome.units : 2;
        consumeDoubleStake(); state.cards.delegated = true; state.cards.streak = 0;
        if (!useImmunity(tid, u)) { const t = addUnits(tid, u, `Delegated by ${currentPlayer().name}`); sfx.chime(); if (t) showToast(`${t.name}: +${u}.`, true); }
        render();
      });
      const pass = document.getElementById("c-pass"); if (pass) pass.onclick = () => { state.turnIdx = (state.turnIdx + 1) % state.players.length; state.cards.streak = 0; state.cards.lastOutcome = null; state.cards.delegated = false; sfx.tap(); render(); };
    } else if (state.activeModule === "timed") {
      const st = document.getElementById("t-start");
      if (st) st.onclick = () => {
        const t = state.timed; t.phase = "running"; t.startedAt = performance.now(); t.lastBeepSec = -1; sfx.go(); render();
        const tick = () => {
          t.remainingMs = Math.max(0, t.totalMs - (performance.now() - t.startedAt));
          const arc = document.getElementById("t-arc"), txt = document.getElementById("t-secs"), circ = 2 * Math.PI * 48;
          if (arc) { arc.setAttribute("stroke-dashoffset", (circ * (1 - t.remainingMs / t.totalMs)).toFixed(2)); if (t.remainingMs <= 1600) arc.setAttribute("stroke", "var(--danger)"); }
          if (txt) txt.textContent = `${(t.remainingMs / 1000).toFixed(1)}s`;
          const ws = Math.ceil(t.remainingMs / 1000);
          if (ws <= 2 && ws > 0 && ws !== t.lastBeepSec) { t.lastBeepSec = ws; sfx.tick(); }
          if (t.remainingMs <= 0) { t.phase = "done"; sfx.bad(); render(); return; }
          timedRaf = requestAnimationFrame(tick);
        };
        timedRaf = requestAnimationFrame(tick);
      };
      const ps = document.getElementById("t-pass"); if (ps) ps.onclick = () => { clearAllTimers(); const u = calcUnits(2); state.timed.units = u; state.timed.passed = true; state.timed.phase = "resolved"; state.timed.outcomeText = `${currentPlayer().name} succeeded! Nominate a guest for ${u} ${unitWord(u)}:`; sfx.good(); render(); };
      const fl = document.getElementById("t-fail"); if (fl) fl.onclick = () => { clearAllTimers(); const p = currentPlayer(), u = calcUnits(2); consumeDoubleStake(); state.timed.units = u; state.timed.passed = false; state.timed.phase = "resolved"; state.timed.outcomeText = `${p.name} fumbled — ${u} ${unitWord(u)}.`; if (!useImmunity(p.id, u)) { addUnits(p.id, u, "Verbal Composure"); sfx.bad(); showToast(`${p.name}: +${u}.`, true); } render(); };
      document.querySelectorAll("[data-tassign]").forEach(b => b.onclick = () => { const tid = b.getAttribute("data-tassign"), u = state.timed.units; consumeDoubleStake(); if (!useImmunity(tid, u)) { const t = addUnits(tid, u, `Assigned by ${currentPlayer().name}`); sfx.chime(); if (t) showToast(`${t.name}: +${u}.`, true); } setupModule("timed"); render(); });
      const nw = document.getElementById("t-new"); if (nw) nw.onclick = () => { setupModule("timed"); sfx.tap(); render(); };
    } else if (state.activeModule === "debate") {
      document.querySelectorAll("[data-vote]").forEach(b => b.onclick = () => {
        const v = b.getAttribute("data-vote");
        if (v === "a+") state.debate.votesA += 1; else if (v === "a-") state.debate.votesA = Math.max(0, state.debate.votesA - 1);
        else if (v === "b+") state.debate.votesB += 1; else state.debate.votesB = Math.max(0, state.debate.votesB - 1);
        sfx.tap(); render();
      });
      const lk = document.getElementById("d-lock"); if (lk) lk.onclick = () => { state.debate.phase = "verdict"; sfx.chime(); render(); };
      const nw = document.getElementById("d-new"); if (nw) nw.onclick = () => { setupModule("debate"); sfx.tap(); render(); };
      document.querySelectorAll("[data-dtog]").forEach(b => b.onclick = () => { const id = b.getAttribute("data-dtog"), a = state.debate.selectedMinority, i = a.indexOf(id); i >= 0 ? a.splice(i, 1) : a.push(id); sfx.tap(); render(); });
      const tie = document.getElementById("d-tie"); if (tie) tie.onclick = () => { consumeDoubleStake(); state.players.forEach(p => { if (!useImmunity(p.id, 1)) p.units += 1; }); logEvent("Consensus deadlock — whole table +1."); state.debate.loggedMinority = true; saveState(); sfx.chime(); showToast("Whole table refreshed (+1)."); render(); };
      const lg = document.getElementById("d-log"); if (lg) lg.onclick = () => {
        const u = calcUnits(1); consumeDoubleStake(); const ns = [];
        state.debate.selectedMinority.forEach(id => { if (!useImmunity(id, u)) { const pl = getPlayer(id); if (pl) { pl.units += u; ns.push(pl.name); } } });
        if (ns.length) { logEvent(`Minority (${ns.join(", ")}): +${u} ${unitWord(u)}`); saveState(); showToast(`Logged +${u} for ${ns.length} guest(s).`); }
        state.debate.loggedMinority = true; sfx.bad(); render();
      };
    } else if (state.activeModule === "wheel") {
      const sp = document.getElementById("w-spin");
      if (sp) sp.onclick = () => {
        if (state.wheel.spinning) return;
        state.wheel.spinning = true; state.wheel.resultSlice = null; state.wheel.resolved = false;
        const n = WHEEL_SLICES.length, idx = Math.floor(Math.random() * n), deg = 360 / n;
        const targetOffset = 360 - (idx * deg + deg / 2), jitter = (Math.random() - 0.5) * (deg * 0.55);
        const mod = ((state.wheel.rotation % 360) + 360) % 360, startRot = state.wheel.rotation;
        const finalRot = startRot + 360 * (5 + Math.floor(Math.random() * 2)) + ((targetOffset + jitter - mod + 360) % 360);
        const rotor = document.getElementById("wheel-rotor"); sp.disabled = true; sp.textContent = "Tray in motion…";
        const t0 = performance.now(), dur = 4200; let lastStep = Math.floor(startRot / deg);
        const tickLoop = () => {
          const t = Math.min(1, (performance.now() - t0) / dur), step = Math.floor((startRot + (finalRot - startRot) * (1 - Math.pow(1 - t, 3.6))) / deg);
          if (step !== lastStep) { lastStep = step; sfx.tick(); }
          if (t < 1) wheelRaf = requestAnimationFrame(tickLoop);
        };
        state.wheel.rotation = finalRot;
        if (rotor) requestAnimationFrame(() => { rotor.style.transform = `rotate(${finalRot.toFixed(2)}deg)`; });
        wheelRaf = requestAnimationFrame(tickLoop);
        reflexTimeout = setTimeout(() => { state.wheel.spinning = false; state.wheel.resultSlice = WHEEL_SLICES[idx]; sfx.chime(); render(); }, dur + 80);
      };
      const ap = document.getElementById("w-apply");
      if (ap && state.wheel.resultSlice) ap.onclick = () => {
        const a = state.wheel.resultSlice.action;
        if (a === "toast") { state.players.forEach(p => { if (!useImmunity(p.id, 1)) p.units += 1; }); logEvent("Table Toast — whole table +1."); saveState(); showToast("Whole table refreshed (+1)."); }
        else if (a === "double") { state.doubleNext = true; logEvent("2× stakes armed for next assessment."); showToast("2× stakes armed!"); }
        else if (a === "immunity") { const p = currentPlayer(); p.immunity += 1; logEvent(`${p.name} earned a Grace Pass.`); saveState(); showToast(`${p.name} earned a Grace Pass!`); }
        state.wheel.resolved = true; sfx.good(); render();
      };
      document.querySelectorAll("[data-wdeleg]").forEach(b => b.onclick = () => {
        const id = b.getAttribute("data-wdeleg"); if (!useImmunity(id, 2)) { const t = addUnits(id, 2, "Tray delegation"); if (t) showToast(`${t.name}: +2 units.`, true); }
        state.wheel.resolved = true; sfx.chime(); render();
      });
      const ln = document.getElementById("w-launch"); if (ln && state.wheel.resultSlice) ln.onclick = () => advanceRound(state.wheel.resultSlice.action);
    }
  }

  render();
})();
