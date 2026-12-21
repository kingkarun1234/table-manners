/* =====================================================================
   PING — Younger-Friendly High-Energy Party Game Decks (v9)
   Bold, cheeky, zero "who is / most likely", zero work, zero unsafe stunts
   ===================================================================== */

window.PING_DATA = {
  PLAYER_COLORS: [
    "#ff4d6d", "#00e5a0", "#ffb703", "#00bbf9", "#f72585", "#b5f23d",
    "#4f6cff", "#ff6d00", "#06d6a0", "#ff8fab", "#a9def9", "#ffd166"
  ],

  INTENSITY: {
    chill: { id: "chill", label: "Warm-Up",  desc: "1–3 sips",   mult: 1,   maxSips: 3, timerSec: 6 },
    party: { id: "party", label: "Hype",     desc: "2–5 sips",   mult: 1.5, maxSips: 5, timerSec: 5 },
    chaos: { id: "chaos", label: "Max Chaos",desc: "Big stakes", mult: 2.2, maxSips: 7, timerSec: 4 }
  },

  GAMES: [
    { id: "dod",      name: "Do or Drink",     tag: "400+ bold dares & timers",   color: "#f72585", icon: "flame" },
    { id: "wyr",      name: "Would You Rather",tag: "Impossible A vs B votes",    color: "#00bbf9", icon: "target" },
    { id: "impostor", name: "Impostor",        tag: "Secret spy pass-the-phone",  color: "#ff6d00", icon: "mask" },
    { id: "dial",     name: "Hot-Take Dial",   tag: "60fps needle guessing game", color: "#b5f23d", icon: "dial" },
    { id: "taboo",    name: "Forbidden Word",  tag: "Fast buzzer taboo dash",     color: "#ff4d6d", icon: "bolt" },
    { id: "scramble", name: "Scramble Dash",   tag: "10s word-glitch blitz",      color: "#00e5a0", icon: "spark" },
    { id: "bottle",   name: "Spin the Bottle", tag: "Flick physics & dares",      color: "#ff4d6d", icon: "bottle" },
    { id: "kings",    name: "King's Cup",      tag: "52-card ring & liquid cup",  color: "#ffb703", icon: "crown" },
    { id: "pong",     name: "Cup Pong Shot",   tag: "Slingshot bounce physics",   color: "#00e5a0", icon: "cup" },
    { id: "bus",      name: "Ride the Bus",    tag: "4-stage 3D card gauntlet",   color: "#00bbf9", icon: "cards" },
    { id: "wheel",    name: "Chaos Wheel",     tag: "Spring flapper roulette",    color: "#b5f23d", icon: "wheel" },
    { id: "dice",     name: "High Roller",     tag: "Rigid-body shake dice",      color: "#ff6d00", icon: "dice" },
    { id: "nhie",     name: "Never Have I",    tag: "Swipe confessions deck",     color: "#f72585", icon: "swipe" },
    { id: "truth",    name: "Truth or Dare",   tag: "Bold truths & wild dares",   color: "#4f6cff", icon: "flame" },
    { id: "bomb",     name: "Hot Potato Bomb", tag: "Panic fuse pass timer",      color: "#ff4d6d", icon: "bomb" },
    { id: "duel",     name: "Tap Duel",        tag: "180° split-screen race",     color: "#00e5a0", icon: "bolt" },
    { id: "five",     name: "5-Second Rule",   tag: "High-pressure rapid list",   color: "#ffb703", icon: "clock" }
  ],

  DOD_PACKS: [
    { id: "all",      label: "All Mixed",   color: "#f72585" },
    { id: "savage",   label: "Savage",      color: "#ff4d6d" },
    { id: "cheeky",   label: "Cheeky",      color: "#ff6d00" },
    { id: "phone",    label: "Phone Chaos", color: "#00bbf9" },
    { id: "physical", label: "Stunts",      color: "#00e5a0" }
  ],

  /* Core bold, edgy-safe, non-sexual, younger-friendly dares (expanded by extra_young_a.js) */
  DO_OR_DRINK: [
    { pack: "savage", diff: "UNHINGED", sips: 6, text: "Rank everyone's outfit tonight from 'Main Character' to 'Got Dressed in the Dark' — zero dodging." },
    { pack: "savage", diff: "BRUTAL",   sips: 5, text: "Put your phone on speaker, call a friend NOT here, and say 'Quick — I need an alibi for Friday, you in?' Wait for their reply." },
    { pack: "savage", diff: "UNHINGED", sips: 6, text: "One-shot rock-paper-scissors showdown vs {target}. Loser takes the full penalty straight away." },
    { pack: "savage", diff: "BRUTAL",   sips: 5, text: "Sit dead silent while {target} roasts you for 30 seconds straight — no defending yourself or smirking.", sec: 30 },
    { pack: "savage", diff: "UNHINGED", sips: 6, text: "Leave your phone UNLOCKED, face-up in the middle of the table for the next 4 full rounds." },
    { pack: "savage", diff: "BRUTAL",   sips: 5, text: "Do your absolute nastiest, most accurate impression of {target} until the room cracks up.", sec: 20 },
    { pack: "savage", diff: "HARD",     sips: 4, text: "Confess the pettiest grudge you are still secretly holding onto right now." },
    { pack: "savage", diff: "BRUTAL",   sips: 5, text: "Deliver a dead-serious courtroom speech defending your single worst life decision.", sec: 25 },
    { pack: "savage", diff: "UNHINGED", sips: 6, text: "Swap seats AND glasses with {target} — if their drink is fuller, tough luck!" },
    { pack: "savage", diff: "BRUTAL",   sips: 5, text: "Admit the biggest waste of money you made in the last 6 months — say the exact price out loud." },
    { pack: "cheeky", diff: "UNHINGED", sips: 6, text: "Look {target} straight in the eyes and deliver the cheesiest, boldest pickup line you know — first to laugh loses." },
    { pack: "cheeky", diff: "BRUTAL",   sips: 5, text: "30-second intense unbroken eye-contact standoff with {target}. First to blink or grin takes the hit.", sec: 30 },
    { pack: "cheeky", diff: "HARD",     sips: 4, text: "Confess your single most ruthless 'instant ick' — zero sugarcoating." },
    { pack: "cheeky", diff: "BRUTAL",   sips: 5, text: "Stand up and cut a dramatic soap-opera breakup monologue aimed at an empty chair.", sec: 25 },
    { pack: "cheeky", diff: "UNHINGED", sips: 6, text: "Write your honest crush 'type' in 4 words on your Notes app — let {target} announce it to the room." },
    { pack: "cheeky", diff: "BRUTAL",   sips: 5, text: "Slow-dance dramatically with a cushion for 20 seconds while locking eyes with the room.", sec: 20 },
    { pack: "cheeky", diff: "HARD",     sips: 4, text: "Admit a wild celebrity crush you would genuinely defend in court." },
    { pack: "cheeky", diff: "BRUTAL",   sips: 5, text: "Let {target} give you a ridiculous nickname — anyone using your real name for 4 rounds takes 2 sips." },
    { pack: "phone",  diff: "UNHINGED", sips: 6, text: "Let {target} send ONE harmless cryptic 3-word text (like 'did you hear?') to a close friend chat." },
    { pack: "phone",  diff: "UNHINGED", sips: 6, text: "Read your last 5 Google or browser searches out loud — raw, zero skipping." },
    { pack: "phone",  diff: "BRUTAL",   sips: 5, text: "Hand your UNLOCKED phone to {target} for 15 seconds — photos gallery ONLY, no deleting or sending.", sec: 15 },
    { pack: "phone",  diff: "BRUTAL",   sips: 5, text: "Open your Screen Time right now and read your #1 most-used app + daily average out loud." },
    { pack: "phone",  diff: "UNHINGED", sips: 6, text: "Send the single word 'soon.' to a close mate with zero context — show the reply when it lands." },
    { pack: "phone",  diff: "BRUTAL",   sips: 5, text: "Show the exact 4th most recent photo in your camera roll — ZERO context allowed." },
    { pack: "phone",  diff: "HARD",     sips: 4, text: "Show how many browser tabs are currently open — over 20 means take 4 sips!" },
    { pack: "phone",  diff: "UNHINGED", sips: 6, text: "Let {target} rename your earliest alarm tomorrow morning to something hilarious." },
    { pack: "physical", diff: "UNHINGED", sips: 6, text: "ICE-COLD POKER FACE: Hold zero expression for 30 seconds while the whole room tries to make you laugh (no touching).", sec: 30 },
    { pack: "physical", diff: "BRUTAL",   sips: 5, text: "Hold a strict forearm plank for 40 full seconds while answering rapid-fire questions from {target}.", sec: 40 },
    { pack: "physical", diff: "UNHINGED", sips: 6, text: "Take 3 full sips of your drink using ZERO hands — spill a drop and double it." },
    { pack: "physical", diff: "BRUTAL",   sips: 5, text: "Wall-sit for 45 seconds straight while keeping a completely calm face.", sec: 45 },
    { pack: "physical", diff: "UNHINGED", sips: 6, text: "Best-of-3 intense thumb war vs {target}. Loser takes the full penalty." },
    { pack: "physical", diff: "BRUTAL",   sips: 5, text: "Say the alphabet completely backwards in under 14 seconds — one stumble fails it.", sec: 14 },
    { pack: "physical", diff: "HARD",     sips: 4, text: "Stand strictly on one foot with eyes closed for 20 seconds without hopping.", sec: 20 },
    { pack: "physical", diff: "BRUTAL",   sips: 5, text: "Speak exclusively in a ridiculous posh royal accent for 60 seconds straight.", sec: 60 }
  ],

  BOTTLE_PROMPTS: [
    "HIGH STAKES: Rock-paper-scissors vs the spinner — loser takes 4 sips!",
    "PHONE ROULETTE: Spinner gets 15 seconds with your unlocked camera roll (no deleting).",
    "WATERFALL CAPTAIN: You start — nobody stops sipping until you lower your glass!",
    "DARE OR 5: Group invents ONE bold harmless dare right now — refuse and take 5.",
    "TRUTH BOMB: Share a secret nobody in this room knows — or take 4 sips.",
    "SWAP EVERYTHING: Trade drinks AND seats with the spinner for 3 rounds.",
    "SPEED CLOCK: 5-second non-stop sip count led by the room!",
    "SEARCH CHECK: Read your last 4 Google searches out loud or take 5.",
    "EYES LOCKED: 25-second unbroken stare-down with the spinner — first smirk loses.",
    "DOUBLE TROUBLE: Both you AND the spinner take 3 sips right now.",
    "ROAST SEAT: Spinner gets 20 seconds to roast you — stay totally silent.",
    "NO HANDS: Take 3 sips using zero hands!"
  ],

  KINGS_RULES: {
    14: { title: "Mega Waterfall",  sub: "Everyone starts sipping together. You can't stop until the person on your right stops!" },
    2:  { title: "You (3 sips)",    sub: "Point at anyone and assign 3 sips right now." },
    3:  { title: "Me (3 sips)",     sub: "Brutal draw — take 3 sips yourself." },
    4:  { title: "Floor Slam!",     sub: "Last hand touching the floor takes 4 sips!" },
    5:  { title: "Team Left",       sub: "Everyone sitting on the left half of the room takes 3 sips." },
    6:  { title: "Team Right",      sub: "Everyone sitting on the right half of the room takes 3 sips." },
    7:  { title: "Heaven Race!",    sub: "Last person throwing both hands straight up takes 4 sips!" },
    8:  { title: "Ride-or-Die",     sub: "Pick a partner. Whenever EITHER of you drinks, BOTH drink!" },
    9:  { title: "Pressure Rhyme",  sub: "Pick a word. Fast circle — first hesitation or repeat takes 4 sips." },
    10: { title: "Cutthroat Cats",  sub: "Pick a category. First player to freeze or repeat takes 4 sips!" },
    11: { title: "Make a Law",      sub: "Invent a brutal house rule in the Rules tab — every slip costs 2 sips!" },
    12: { title: "Question Master", sub: "Trap the room! Anyone who answers ANY question you ask takes 3 sips." },
    13: { title: "KING'S CUP!",     sub: "Pour a splash into the center cup (or wild mix)! The 4th King finishes it!" }
  },

  WHEEL_SLICES: [
    { label: "Take 4",     color: "#ff4d6d", type: "self", sips: 4, text: "Take 4 big sips right now." },
    { label: "Give 5",     color: "#00e5a0", type: "give", sips: 5, text: "Hand out 5 sips anywhere!" },
    { label: "Waterfall",  color: "#ffb703", type: "all",  sips: 3, text: "Lead a table-wide waterfall!" },
    { label: "Hard Dare",  color: "#f72585", type: "self", sips: 5, text: "Room picks a bold dare — dodge it and take 5!" },
    { label: "Phone Risk", color: "#00bbf9", type: "self", sips: 5, text: "Read 4 search terms out loud — or take 5!" },
    { label: "All Sip 3",  color: "#ff6d00", type: "all",  sips: 3, text: "Everyone takes 3 straight sips!" },
    { label: "Safe?",      color: "#b5f23d", type: "safe", sips: 0, text: "Lucky spin — you dodge this one!" },
    { label: "New Law",    color: "#4f6cff", type: "rule", sips: 0, text: "Add a brutal rule in the Rules tab!" },
    { label: "Speed 5s",   color: "#ff4d6d", type: "self", sips: 5, text: "5-second non-stop sip count!" },
    { label: "Expose",     color: "#00e5a0", type: "self", sips: 4, text: "Answer one bold truth or take 4!" },
    { label: "Swap Cup",   color: "#ffb703", type: "give", sips: 0, text: "Swap drinks with whoever is sitting opposite!" },
    { label: "DOUBLE IT",  color: "#f72585", type: "self", sips: 6, text: "Max chaos! Big 6-sip hit (or swap with water)!" }
  ],

  NHIE_PROMPTS: {
    chill: [
      "Never have I ever eaten cereal straight out of the box past midnight.",
      "Never have I ever blamed my phone dying when I was literally just ignoring someone.",
      "Never have I ever walked into the completely wrong room and acted totally confident.",
      "Never have I ever stayed up past 4 AM scrolling nonsense when I promised to sleep early.",
      "Never have I ever laughed so hard I spat out my drink.",
      "Never have I ever accidentally dropped my phone flat on my face in bed."
    ],
    party: [
      "Never have I ever sent a risky text and instantly slammed my phone onto airplane mode.",
      "Never have I ever pretended to know the lyrics to a song in front of everyone.",
      "Never have I ever stalked someone's profile back to 2018 and accidentally liked a photo.",
      "Never have I ever secretly checked someone's screen while they typed a message.",
      "Never have I ever done something ridiculously embarrassing strictly because someone dared me.",
      "Never have I ever lied during a round of Never Have I Ever!"
    ],
    chaos: [
      "Never have I ever sneaked out of the house after midnight like a movie ninja.",
      "Never have I ever kept a wild secret that would shock this entire friend group.",
      "Never have I ever sent a chaotic voice note to the completely wrong group chat.",
      "Never have I ever gotten caught red-handed doing something I swore I never did.",
      "Never have I ever lost a ridiculous dare and instantly regretted my confidence.",
      "Never have I ever accidentally exposed my own Notes app on a screen share."
    ]
  },

  TRUTH_OR_DARE: [
    { kind: "TRUTH", text: "What's the pettiest grudge you still quietly refuse to drop?", sips: 4 },
    { kind: "DARE",  text: "Hand your unlocked phone to the player on your left for 15 seconds (gallery only, no deleting).", sips: 5 },
    { kind: "TRUTH", text: "What's the shadiest white lie you got away with completely?", sips: 4 },
    { kind: "DARE",  text: "Read your last 5 Google searches out loud — raw, zero skipping.", sips: 5 },
    { kind: "TRUTH", text: "What's the most chaotic text you typed and instantly deleted?", sips: 4 },
    { kind: "DARE",  text: "Hold a strict forearm plank for 35 seconds right now — drop early and take 5.", sips: 5 }
  ],

  WYR_PROMPTS: [
    { a: "Leak your entire Notes app publicly", b: "Leak your last 30 Google searches publicly" },
    { a: "Never use music headphones again", b: "Never watch another movie again" },
    { a: "Always talk at shouting volume", b: "Always whisper forever" },
    { a: "Send 'we need to talk' to 5 random contacts", b: "Hand your unlocked phone over for 30s (gallery only)" },
    { a: "Give up your phone for 7 full days", b: "Only eat plain unbuttered toast for 7 full days" },
    { a: "Always show up 2 hours early everywhere", b: "Always show up 45 minutes late everywhere" }
  ],

  FIVE_SECOND_PROMPTS: [
    "Name 3 terrible texts to send at 2 AM",
    "Name 3 songs everyone yells at max volume",
    "Name 3 things you instantly hide when guests arrive",
    "Name 3 awful excuses for being 2 hours late",
    "Name 3 apps you close fastest if someone peeks",
    "Name 3 chaotic snacks eaten straight from the packet"
  ],

  BOMB_PROMPTS: [
    "Name a fast-food chain",
    "Name a movie villain",
    "Name an excuse for cancelling plans",
    "Name a terrible superpower",
    "Name a song everyone knows",
    "Name a video game"
  ],

  /* NEW GAME 1: IMPOSTOR (Pass-the-phone secret role game — 80+ locations) */
  IMPOSTOR_TOPICS: [
    "Cinema Back Row", "Roller Coaster", "Bowling Alley", "Escape Room", "Arcade",
    "Waterpark", "Karaoke Booth", "Treehouse", "Haunted House", "Midnight Airport",
    "Theme Park Queue", "Ice Skating Rink", "Mini Golf", "Supermarket at 1 AM", "Camping Tent",
    "House Party Kitchen", "Trampoline Park", "Zoo Reptile House", "Aquarium Tunnel", "Pizza Shop",
    "Laser Tag Arena", "Beach Pier", "Subway Carriage", "Rooftop Terrace", "Paintball Field",
    "Ghost Train", "Ferris Wheel", "Concert Front Row", "Festival Campsite", "Skatepark",
    "Library Silent Zone", "Hotel Lift", "Gym Locker Room", "Ski Lift", "Surf Shack",
    "Spaceship Deck", "Pirate Ship", "Submarine", "Castle Dungeon", "Volcano Base",
    "Desert Oasis", "Spy Vault", "Museum After Hours", "Planetarium", "Comic Con",
    "Train Dining Car", "Diner Booth", "Drive-In Cinema", "Go-Kart Track", "Funfair Bumper Cars",
    "Snow Cabin", "Mountain Cable Car", "City Bus Back Seat", "Shopping Mall Food Court", "Bakery",
    "Coffee Shop", "Barber Chair", "Tattoo Parlour", "Bookshop Attic", "Botanical Greenhouse",
    "Ice Rink", "Music Studio", "TV Game Show Set", "Podcast Booth", "Recording Stage",
    "Football Stadium", "Tennis Court", "Swimming Pool", "Sauna", "Rock Climbing Wall",
    "Harbour Ferry", "Cruise Deck", "Lighthouse Top", "Windmill", "Farm Barn",
    "Secret Bunker", "Magic Show Stage", "Circus Tent", "Night Market", "Ramen Bar"
  ],

  /* NEW GAME 2: FORBIDDEN WORD / TABOO DASH (60+ cards, 5 banned words each) */
  TABOO_CARDS: [
    { word: "TIKTOK", ban: ["VIDEO", "SCROLL", "DANCE", "VIRAL", "PHONE"] },
    { word: "PIZZA", ban: ["CHEESE", "SLICE", "CRUST", "ITALY", "OVEN"] },
    { word: "AIRPORT", ban: ["PLANE", "FLY", "SECURITY", "LUGGAGE", "GATE"] },
    { word: "KARAOKE", ban: ["SING", "MIC", "SONG", "MUSIC", "STAGE"] },
    { word: "MINECRAFT", ban: ["BLOCK", "CREEPER", "BUILD", "GAME", "DIAMOND"] },
    { word: "SPOTIFY", ban: ["MUSIC", "SONG", "PLAYLIST", "LISTEN", "WRAPPED"] },
    { word: "ROLLER COASTER", ban: ["RIDE", "SCREAM", "FAST", "PARK", "LOOP"] },
    { word: "ZOMBIE", ban: ["DEAD", "BRAIN", "BITE", "HORROR", "WALK"] },
    { word: "SELFIE", ban: ["PHOTO", "CAMERA", "FACE", "PHONE", "POSE"] },
    { word: "GHOST", ban: ["SCARY", "HAUNT", "DEAD", "WHITE", "BOO"] },
    { word: "SUBMARINE", ban: ["WATER", "DEEP", "OCEAN", "BOAT", "YELLOW"] },
    { word: "NINJA", ban: ["BLACK", "STEALTH", "SWORD", "JAPAN", "FIGHT"] },
    { word: "POPCORN", ban: ["CINEMA", "MOVIE", "BUTTER", "SALT", "CORN"] },
    { word: "VOLCANO", ban: ["LAVA", "HOT", "ERUPT", "FIRE", "ASH"] },
    { word: "CAMPING", ban: ["TENT", "FIRE", "WOODS", "SLEEP", "OUTSIDE"] },
    { word: "PIRATE", ban: ["SHIP", "GOLD", "EYEPATCH", "SEA", "TREASURE"] },
    { word: "SKELETON", ban: ["BONE", "SKULL", "BODY", "SPOOKY", "HALLOWEEN"] },
    { word: "MEME", ban: ["FUNNY", "INTERNET", "JOKE", "VIRAL", "PICTURE"] },
    { word: "BOWLING", ban: ["BALL", "PIN", "STRIKE", "LANE", "SHOE"] },
    { word: "PENGUIN", ban: ["ICE", "BIRD", "BLACK", "WHITE", "WADDLE"] },
    { word: "SUPERHERO", ban: ["CAPE", "POWER", "SAVE", "COMIC", "VILLAIN"] },
    { word: "CHOCOLATE", ban: ["SWEET", "BROWN", "CANDY", "COCOA", "MILK"] },
    { word: "HEADPHONES", ban: ["EAR", "MUSIC", "LISTEN", "SOUND", "WIRELESS"] },
    { word: "ASTRONAUT", ban: ["SPACE", "MOON", "ROCKET", "SUIT", "FLOAT"] },
    { word: "SNOWMAN", ban: ["COLD", "CARROT", "WINTER", "WHITE", "MELT"] },
    { word: "DRAGON", ban: ["FIRE", "WING", "FLY", "SCALES", "MONSTER"] },
    { word: "WIFI", ban: ["INTERNET", "SIGNAL", "ROUTER", "PASSWORD", "CONNECT"] },
    { word: "FESTIVAL", ban: ["MUSIC", "TENT", "MUD", "STAGE", "CROWD"] },
    { word: "PANCAKE", ban: ["SYRUP", "FLAT", "BREAKFAST", "FLIP", "BATTER"] },
    { word: "DETECTIVE", ban: ["CLUE", "MYSTERY", "CRIME", "SOLVE", "SPY"] },
    { word: "SHARK", ban: ["OCEAN", "FIN", "TEETH", "SWIM", "BITE"] },
    { word: "ALARM", ban: ["WAKE", "SOUND", "MORNING", "SNOOZE", "CLOCK"] },
    { word: "TATTOO", ban: ["INK", "SKIN", "NEEDLE", "PERMANENT", "ART"] },
    { word: "VAMPIRE", ban: ["BLOOD", "FANG", "BAT", "NIGHT", "GARLIC"] },
    { word: "RAINBOW", ban: ["COLOR", "RAIN", "SKY", "SUN", "ARC"] },
    { word: "MICROWAVE", ban: ["HEAT", "FOOD", "BEEP", "KITCHEN", "WARM"] },
    { word: "SKATEBOARD", ban: ["WHEEL", "TRICK", "FLIP", "RAMP", "ROLL"] },
    { word: "ESCAPE ROOM", ban: ["LOCK", "PUZZLE", "KEY", "CLUE", "TIME"] },
    { word: "BURGER", ban: ["BUN", "BEEF", "FRIES", "CHEESE", "GRILL"] },
    { word: "DINOSAUR", ban: ["EXTINCT", "REX", "OLD", "FOSSIL", "ROAR"] },
    { word: "TEXTING", ban: ["MESSAGE", "PHONE", "SEND", "EMOJI", "TYPE"] },
    { word: "MIRROR", ban: ["GLASS", "FACE", "LOOK", "REFLECT", "WALL"] },
    { word: "LIGHTNING", ban: ["STORM", "THUNDER", "SKY", "FLASH", "BOLT"] },
    { word: "MAGNET", ban: ["METAL", "STICK", "FRIDGE", "PULL", "IRON"] },
    { word: "COMPASS", ban: ["NORTH", "MAP", "DIRECTION", "SOUTH", "NEEDLE"] },
    { word: "FIREWORKS", ban: ["SKY", "EXPLODE", "BANG", "COLOR", "NIGHT"] },
    { word: "CACTUS", ban: ["DESERT", "SPIKE", "GREEN", "PLANT", "DRY"] },
    { word: "HELICOPTER", ban: ["FLY", "BLADE", "SPIN", "SKY", "CHOPPER"] },
    { word: "UMBRELLA", ban: ["RAIN", "WET", "OPEN", "COVER", "WIND"] },
    { word: "SANDCASTLE", ban: ["BEACH", "BUCKET", "WAVE", "SEA", "SHOVEL"] },
    { word: "TRAMPOLINE", ban: ["JUMP", "BOUNCE", "HIGH", "SPRING", "FLIP"] },
    { word: "FLASHLIGHT", ban: ["DARK", "BEAM", "BATTERY", "SHINE", "LIGHT"] },
    { word: "BALLOON", ban: ["AIR", "FLOAT", "POP", "PARTY", "RUBBER"] },
    { word: "WATERFALL", ban: ["RIVER", "DROP", "SPLASH", "CLIFF", "WET"] },
    { word: "SUBWAY", ban: ["TRAIN", "UNDERGROUND", "STATION", "TUNNEL", "TRACK"] },
    { word: "POPSTAR", ban: ["FAMOUS", "SING", "CONCERT", "FAN", "STAGE"] },
    { word: "CHEWING GUM", ban: ["BUBBLE", "MINT", "MOUTH", "STICKY", "BLOW"] },
    { word: "TELESCOPE", ban: ["STAR", "SPACE", "LOOK", "LENS", "PLANET"] },
    { word: "BICYCLE", ban: ["PEDAL", "WHEEL", "RIDE", "HELMET", "CHAIN"] },
    { word: "GLITTER", ban: ["SHINY", "SPARKLE", "DUST", "GLUE", "MESS"] }
  ],

  /* NEW GAME 3: HOT-TAKE DIAL / WAVELENGTH (50+ spectrum pairs) */
  DIAL_SPECTRUMS: [
    ["Harmless", "Total Chaos"], ["Boring", "Iconic"], ["Overrated", "Underrated"],
    ["Cringe", "Cool"], ["Snack", "Full Meal"], ["Easy", "Impossible"],
    ["Cute", "Terrifying"], ["Cheap", "Luxury"], ["Quiet", "Deafening"],
    ["Useless", "Essential"], ["Weird", "Normal"], ["Slow", "Instant"],
    ["Forgivable", "Unforgivable"], ["Chill", "Sweaty"], ["Safe Bet", "Wild Risk"],
    ["Forgotten", "Unforgettable"], ["Old School", "Futuristic"], ["Weak", "Lethal"],
    ["Dry", "Hilarious"], ["Sad", "Hype"], ["Honest", "Shady"],
    ["Low Effort", "Try-Hard"], ["Tiny", "Massive"], ["Messy", "Spotless"],
    ["Cold", "Boiling"], ["Bitter", "Sweet"], ["Secret", "Public"],
    ["Lucky", "Skill"], ["Real", "Fake"], ["Calm", "Unhinged"],
    ["Childish", "Genius"], ["Basic", "Unique"], ["Mild", "Radioactive"],
    ["Early", "Too Late"], ["Polite", "Savage"], ["Flat", "Chaotic"],
    ["Solo Vibe", "Party Anthem"], ["Awkward", "Smooth"], ["Trash", "Masterpiece"],
    ["Soft", "Brutal"], ["Forgettable", "Legendary"], ["Sketchy", "Trustworthy"],
    ["Cozy", "Chaotic"], ["Dramatic", "Unbothered"], ["Classic", "Experimental"],
    ["Obvious", "Mind-Blowing"], ["Guilty Pleasure", "Pure Art"], ["Broke", "Baller"],
    ["Innocent", "Guilty"], ["Sleepy", "Electric"]
  ],

  /* NEW GAME 4: SCRAMBLE DASH (100+ scrambled fun words) */
  SCRAMBLE_WORDS: [
    { w: "AVENGERS", hint: "Marvel team" }, { w: "MINECRAFT", hint: "Blocky game" },
    { w: "FORTNITE", hint: "Battle royale" }, { w: "SPIDERMAN", hint: "Web-slinger" },
    { w: "PEPPERONI", hint: "Pizza topping" }, { w: "CHOCOLATE", hint: "Sweet treat" },
    { w: "BASKETBALL", hint: "Hoops sport" }, { w: "SKATEBOARD", hint: "4-wheel ride" },
    { w: "ROLLERCOASTER", hint: "Theme park thrill" }, { w: "HEADPHONES", hint: "Audio gear" },
    { w: "WATERMELON", hint: "Summer fruit" }, { w: "STRAWBERRY", hint: "Red berry" },
    { w: "HAMBURGER", hint: "Fast food classic" }, { w: "MILKSHAKE", hint: "Thick drink" },
    { w: "ASTRONAUT", hint: "Space explorer" }, { w: "DINOSAUR", hint: "Ancient reptile" },
    { w: "HURRICANE", hint: "Massive storm" }, { w: "VOLCANO", hint: "Lava mountain" },
    { w: "SUBMARINE", hint: "Underwater craft" }, { w: "HELICOPTER", hint: "Spinning blades" },
    { w: "FLASHLIGHT", hint: "Dark-mode beam" }, { w: "TRAMPOLINE", hint: "Backyard bounce" },
    { w: "FIREWORKS", hint: "Sky explosions" }, { w: "KARAOKE", hint: "Mic night" },
    { w: "POPCORN", hint: "Cinema snack" }, { w: "CHEESECAKE", hint: "Dessert slice" },
    { w: "PINEAPPLE", hint: "Spiky fruit" }, { w: "BLUEBERRY", hint: "Tiny fruit" },
    { w: "CINNAMON", hint: "Warm spice" }, { w: "MARSHMALLOW", hint: "Campfire squish" },
    { w: "GUACAMOLE", hint: "Avocado dip" }, { w: "SPAGHETTI", hint: "Long pasta" },
    { w: "QUESADILLA", hint: "Cheesy fold" }, { w: "CROISSANT", hint: "Flaky pastry" },
    { w: "PANCAKES", hint: "Syrup stack" }, { w: "SMOOTHIE", hint: "Blended cup" },
    { w: "LEMONADE", hint: "Fizzy citrus" }, { w: "ESPRESSO", hint: "Strong shot" },
    { w: "DETECTIVE", hint: "Clue hunter" }, { w: "LIGHTNING", hint: "Storm flash" },
    { w: "LABYRINTH", hint: "Giant maze" }, { w: "PHANTOM", hint: "Ghostly figure" },
    { w: "EXPLOSION", hint: "Big boom" }, { w: "TREASURE", hint: "Pirate loot" },
    { w: "SKELETON", hint: "Bone squad" }, { w: "WEREWOLF", hint: "Full moon beast" },
    { w: "VAMPIRE", hint: "Night fangs" }, { w: "GLACIER", hint: "Moving ice" },
    { w: "ASTEROID", hint: "Space rock" }, { w: "SATELLITE", hint: "Orbit dish" },
    { w: "TELESCOPE", hint: "Star viewer" }, { w: "COMPASS", hint: "North finder" },
    { w: "BACKPACK", hint: "Gear bag" }, { w: "CAMPFIRE", hint: "Night flames" },
    { w: "WATERPARK", hint: "Slide heaven" }, { w: "AQUARIUM", hint: "Fish gallery" },
    { w: "CARNIVAL", hint: "Ride fair" }, { w: "FESTIVAL", hint: "Live music weekend" },
    { w: "SYMPHONY", hint: "Orchestra piece" }, { w: "ACOUSTIC", hint: "Unplugged guitar" },
    { w: "CHAMPION", hint: "Trophy winner" }, { w: "MARATHON", hint: "Long race" },
    { w: "VOLLEYBALL", hint: "Beach net sport" }, { w: "BADMINTON", hint: "Shuttlecock sport" },
    { w: "SNOWBOARD", hint: "Winter carve" }, { w: "SURFBOARD", hint: "Ocean rider" },
    { w: "PARACHUTE", hint: "Sky canopy" }, { w: "BOOMERANG", hint: "Comes back" },
    { w: "DOMINOES", hint: "Toppling tiles" }, { w: "MONOPOLY", hint: "Board classic" },
    { w: "ROULETTE", hint: "Spinning wheel" }, { w: "PINBALL", hint: "Arcade flippers" },
    { w: "BLUETOOTH", hint: "Wireless link" }, { w: "ALGORITHM", hint: "Feed brain" },
    { w: "MICROWAVE", hint: "Fast heater" }, { w: "UMBRELLA", hint: "Rain shield" },
    { w: "SUITCASE", hint: "Travel box" }, { w: "PASSPORT", hint: "Border book" },
    { w: "KANGAROO", hint: "Jumping pouch" }, { w: "FLAMINGO", hint: "Pink bird" },
    { w: "CHAMELEON", hint: "Colour changer" }, { w: "HEDGEHOG", hint: "Spiky ball" },
    { w: "OCTOPUS", hint: "Eight arms" }, { w: "JELLYFISH", hint: "Floaty sting" },
    { w: "BUTTERFLY", hint: "Painted wings" }, { w: "TARANTULA", hint: "Giant spider" },
    { w: "CROCODILE", hint: "River snap" }, { w: "ELEPHANT", hint: "Giant trunk" },
    { w: "GIRAFFE", hint: "Long neck" }, { w: "SQUIRREL", hint: "Nut chaser" },
    { w: "CHEETAH", hint: "Fastest cat" }, { w: "DOLPHIN", hint: "Smart swimmer" },
    { w: "RACCOON", hint: "Trash bandit" }, { w: "PLATYPUS", hint: "Duck-billed weirdo" },
    { w: "AVOCADO", hint: "Green toast star" }, { w: "BROCCOLI", hint: "Tiny green tree" },
    { w: "CUCUMBER", hint: "Cool crunch" }, { w: "MUSHROOM", hint: "Forest cap" },
    { w: "PISTACHIO", hint: "Green nut" }, { w: "CARAMEL", hint: "Golden sweet" }
  ],

  SUITS: [
    { id: "spades",   sym: "♠", red: false },
    { id: "hearts",   sym: "♥", red: true  },
    { id: "diamonds", sym: "♦", red: true  },
    { id: "clubs",    sym: "♣", red: false }
  ],

  RANKS: [
    { v: 2, l: "2" }, { v: 3, l: "3" }, { v: 4, l: "4" }, { v: 5, l: "5" },
    { v: 6, l: "6" }, { v: 7, l: "7" }, { v: 8, l: "8" }, { v: 9, l: "9" },
    { v: 10, l: "10" }, { v: 11, l: "J" }, { v: 12, l: "Q" }, { v: 13, l: "K" },
    { v: 14, l: "A" }
  ]
};
