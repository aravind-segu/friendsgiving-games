// All game content lives here. Edit freely; no other code needs to change.

// Randomly drawn teams (prefilled on the Setup screen; team names left blank)
export const DEFAULT_PLAYERS: [string[], string[]] = [
  ["Player 1", "Player 2", "Player 3", "Player 4"],
  ["Player 5", "Player 6", "Player 7", "Player 8"],
];

export const TEAM_NAME_SUGGESTIONS = [
  "The Gravy Boats",
  "Stuffed & Dangerous",
  "Turkey Lurkeys",
  "Mashed Potatoes, Mashed Feelings",
  "The Drumsticks",
  "Pie Hard",
  "Cranberry Sauced",
  "Thankful 4 Nothing",
];

// ---------- Blurry Reveal ----------
// Each image is hidden ONE way: "pixel" (chunky pixels), "tiles" (cover tiles flip away) or "blur".
export type RevealMode = "pixel" | "tiles" | "blur";
export type BlurImage = { file: string; answer: string; mode: RevealMode };
export const BLUR_IMAGES: BlurImage[] = [
  { file: "haaland.jpeg", answer: "Erling Haaland 🇳🇴", mode: "blur" },
  { file: "elizabethHolmes.jpeg", answer: "Elizabeth Holmes 🩸", mode: "pixel" },
  { file: "notLikeUs.jpeg", answer: "Not Like Us 🦉 (Drake's house)", mode: "pixel" },
  { file: "Lazeez.png", answer: "Lazeez 🥙", mode: "blur" },
  { file: "australiaBreakDancer.jpeg", answer: "Raygun 🦘", mode: "pixel" },
  { file: "badBunny.webp", answer: "Bad Bunny at the Super Bowl 🐰", mode: "pixel" },
  { file: "Dana_Porter_Library_2.jpg", answer: "Dana Porter Library 📚", mode: "pixel" },
  { file: "jensenHuang.webp", answer: "Jensen Huang + the \"spy\" 🕵️", mode: "pixel" },
  { file: "trumpSleeping.jpeg", answer: "Trump, asleep 😴", mode: "pixel" },
  { file: "bieber.jpg", answer: "Bieber watching YouTube at Coachella 💻", mode: "blur" },
];
export const BLUR_SECONDS = 30;
export const BLUR_MAX_POINTS = 3; // points drop 3 -> 2 -> 1 as the picture clears

// Difficulty knobs per style (lower start values = easier). t runs 0 -> 1 over BLUR_SECONDS.
export const REVEAL = {
  pixel: { startBlock: 70, curve: 1.6 },           // starting pixel size in px
  blur: { startPx: 22, curve: 1.4, startZoom: 1.5 }, // starting blur in px + slight zoom
  tiles: { openAtStart: 7, goneAt: 0.85 },          // tiles open at t=0; all gone at 85% of the time
};
export const TILE_COLS = 6;
export const TILE_ROWS = 5;

// ---------- Password ----------
export const PASSWORD_WORDS = ["Crush", "Pitch", "Draft", "Spring", "Seal", "Trunk", "Jam", "Shadow", "Toast", "Date"];
export const PASSWORD_SPARES = ["Bolt", "Crane", "Scale", "Pupil", "Organ", "Bank", "Squash", "Mercury", "Ruler", "Match"];
export const PASSWORD_POINTS = 3;
export const PASSWORD_ONE_CLUE_BONUS = 2; // extra if guessed on the very first clue
export const PASSWORD_SECONDS = 45;

// ---------- Close Enough ----------
export type PrecisionKind = "halves" | "target" | "timer";
export type PrecisionChallenge = {
  id: number;
  name: string;
  emoji: string;
  rules: string;
  kind: PrecisionKind;
  target?: number;
  unit: string;
  inputLabels?: [string, string]; // for "halves"
};
export const PRECISION_CHALLENGES: PrecisionChallenge[] = [
  { id: 1, name: "Banana Split", emoji: "🍌", kind: "halves", unit: "g", inputLabels: ["Piece A", "Piece B"],
    rules: "Cut a banana exactly in half. Weigh both pieces. Smallest difference wins." },
  { id: 2, name: "Taste the Precision", emoji: "🌈", kind: "target", target: 15, unit: "Skittles",
    rules: "Grab ONE handful of Skittles. No counting, no adjusting. Closest to 15 wins." },
  { id: 3, name: "Cut the Deck", emoji: "🃏", kind: "target", target: 26, unit: "cards",
    rules: "One cut of a full deck. Closest to exactly 26 cards wins." },
  { id: 4, name: "Half-Doh", emoji: "🟡", kind: "halves", unit: "g", inputLabels: ["Half A", "Half B"],
    rules: "Split the Play-Doh in half by eye. Weigh both halves. Smallest difference wins." },
  { id: 5, name: "Pour Decisions", emoji: "💧", kind: "target", target: 250, unit: "ml",
    rules: "Pour 250 ml of water into a cup by eye. Closest to 250 ml wins." },
  { id: 6, name: "String Theory", emoji: "✂️", kind: "target", target: 6, unit: "inches",
    rules: "Cut a piece of string to exactly 6 inches by eye. No rulers! Measure it after. Closest to 6 inches wins." },
  { id: 7, name: "The Turkey Timer", emoji: "⏱️", kind: "timer", unit: "s",
    rules: "Blindfolded. Stop the clock exactly on your random target. Everyone plays!" },
];
export const PRECISION_POINTS = 5;
export const TIMER_MIN = 6;
export const TIMER_MAX = 20;

// ---------- Reverse Quiz ----------
export type ReverseItem = { answer: string; question: string; specific: boolean };
export const REVERSE_POINTS = 2;
export const REVERSE_QUIZ: ReverseItem[] = [
  { answer: "Kachow!", question: "What's Lightning McQueen's catchphrase?", specific: true },
  { answer: "Venezuela · Colombia · Ecuador · Peru · Bolivia · Chile · Argentina", question: "Which countries does the Andes run through?", specific: true },
  { answer: "Seven", question: "How many continents / days in a week / Harry Potter books / deadly sins…?", specific: false },
  { answer: "Aubrey Drake Graham · Abel Makkonen Tesfaye · Jacques Bermon Webster II", question: "What are the real names of Drake, The Weeknd and Travis Scott?", specific: true },
  { answer: "Blue · Yellow · Black · Green · Red", question: "What are the colours of the Olympic rings?", specific: true },
  { answer: "Apple · Microsoft · Alphabet · Amazon · Meta · Nvidia · Tesla", question: "Who are the \"Magnificent Seven\"?", specific: true },
  { answer: "Goose", question: "Who really runs the University of Waterloo? (or: What chased you to your midterm? Who was Maverick's wingman in Top Gun?)", specific: false },
  { answer: "Spain · Argentina · France · Germany · Spain", question: "Who won the last 5 men's World Cups (2026 → 2010)?", specific: true },
  { answer: "Eggs · Flour · Milk · Butter", question: "What goes into pancakes?", specific: false },
  { answer: "Australia · France · UK · USA", question: "Where are tennis's four Grand Slams played?", specific: true },
  { answer: "Avocado · Cucumber · Crab", question: "What's in a California roll?", specific: true },
  { answer: "Ne Zha 2 · Zootopia 2 · Demon Slayer: Infinity Castle", question: "What were the 3 highest-grossing animated movies of 2025?", specific: true },
  { answer: "Greenland", question: "What's the biggest island in the world? (or: What does Trump want to buy?)", specific: false },
  { answer: "How to Be · Little Ashes · Twilight", question: "What were Robert Pattinson's first three lead roles?", specific: true },
  { answer: "Heath Ledger · Joaquin Phoenix · Jared Leto", question: "Who are three actors who've played the Joker?", specific: true },
  { answer: "Kevin", question: "Who got left behind in Home Alone? (or The Office, the Minions…)", specific: false },
  { answer: "Burj Khalifa · Merdeka 118 · Shanghai Tower", question: "What are the 3 tallest buildings in the world?", specific: true },
  { answer: "Park Place · Boardwalk", question: "What are the dark-blue properties on a Monopoly board?", specific: true },
  { answer: "Travis Kelce", question: "Who is Taylor Swift engaged to?", specific: false },
  { answer: "November 19, 2026", question: "When did GTA VI finally come out?", specific: true },
];

// ---------- Hold My Gravy ----------
export const PHYSICAL_CHALLENGES = [
  { name: "Rubber Band Pyramid", emoji: "🥤",
    rules: "Using ONLY a rubber band with strings attached (each player holds a string), stack the Solo cups into a pyramid. No hands on the cups!",
    props: "Rubber band · String · Solo cups" },
  { name: "Chopstick Drop", emoji: "🥢",
    rules: "Hold a chopstick and get it into the water bottle while looking ONLY through your phone's selfie camera. No looking down!",
    props: "2 water bottles · Chopsticks" },
  { name: "Blind Delivery", emoji: "🙈",
    rules: "A blindfolded player carries the ball to the bucket and drops it in, guided ONLY by their team's shouting.",
    props: "Blindfold · Ball · Bucket" },
];

// ---------- Feud ----------
export const FEUD_ENABLED = false; // hidden from Home; set true to bring it back
export type FeudRound = { question: string; answers: [string, number][]; source?: string; real: boolean };
export const FEUD_ROUNDS: FeudRound[] = [
  { real: true, question: "Name one of the most populous countries", source: "UN, 2024",
    answers: [["India", 30], ["China", 25], ["USA", 18], ["Indonesia", 12], ["Pakistan", 9], ["Nigeria", 6]] },
  { real: false, question: "Name something you NEVER want to hear your pilot say",
    answers: [["\"Oops\"", 30], ["\"Uh oh\"", 22], ["\"Is anyone here a pilot?\"", 16], ["\"Brace for impact\"", 13], ["\"We're low on fuel\"", 10], ["\"First time flying one of these\"", 9]] },
  { real: true, question: "Name one of the tallest mountains on Earth",
    answers: [["Everest", 30], ["K2", 25], ["Kangchenjunga", 18], ["Lhotse", 12], ["Makalu", 9], ["Cho Oyu", 6]] },
  { real: false, question: "Name something you should never say on a first date",
    answers: [["\"I'm married\"", 30], ["Your ex's name", 22], ["\"I love you\"", 15], ["\"My mom's going to love you\"", 12], ["\"How many kids do you want?\"", 11], ["\"Can you get this?\"", 10]] },
  { real: true, question: "Name one of the busiest airports in the world", source: "ACI, 2025 passengers",
    answers: [["Atlanta", 30], ["Dubai", 25], ["Tokyo Haneda", 18], ["Dallas/Fort Worth", 12], ["Shanghai Pudong", 9], ["Chicago O'Hare", 6]] },
  { real: false, question: "Name something your mom always asks when she calls",
    answers: [["\"Did you eat?\"", 34], ["\"When are you coming home?\"", 22], ["\"Are you seeing anyone?\"", 18], ["\"How's work?\"", 12], ["\"Are you sleeping enough?\"", 8], ["\"Did you call your grandma?\"", 6]] },
  { real: true, question: "Name an NBA team with the most championships", source: "Through the Knicks' 2026 title",
    answers: [["Celtics (18)", 30], ["Lakers (17)", 25], ["Warriors (7)", 18], ["Bulls (6)", 12], ["Spurs (5)", 9], ["Knicks / Heat / Pistons / 76ers (3)", 6]] },
  { real: false, question: "Name something people lie about on dating apps",
    answers: [["Height", 40], ["Age", 22], ["Job", 14], ["Photos", 12], ["Weight", 7], ["Hobbies", 5]] },
  { real: true, question: "Name one of the best-selling video games of all time", source: "Lifetime sales, Nov 2026",
    answers: [["Minecraft", 30], ["GTA V", 25], ["Red Dead Redemption 2", 18], ["Wii Sports", 12], ["Mario Kart 8", 9], ["PUBG", 6]] },
  { real: false, question: "Name something you'd find in a junk drawer",
    answers: [["Batteries", 30], ["Rubber bands", 20], ["Takeout menus", 15], ["Tape", 13], ["Pens", 12], ["Random keys", 10]] },
  { real: true, question: "Name one of the most-followed people on Instagram", source: "Nov 2026",
    answers: [["Cristiano Ronaldo", 30], ["Messi", 25], ["Selena Gomez", 18], ["Kylie Jenner", 12], ["The Rock", 9], ["Ariana Grande", 6]] },
  { real: false, question: "Name something you do when the Wi-Fi goes down",
    answers: [["Restart the router", 38], ["Use phone data", 25], ["Complain", 14], ["Read a book", 9], ["Go outside", 8], ["Talk to family", 6]] },
];
