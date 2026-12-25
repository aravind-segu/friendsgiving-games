import { transform } from "../app/web/node_modules/esbuild/lib/main.js";
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const src = readFileSync("../app/web/src/content.ts", "utf8");
const { code } = await transform(src, { loader: "ts", format: "esm" });
writeFileSync("/tmp/content.mjs", code);
const C = await import("/tmp/content.mjs?" + Date.now());

const esc = (s) => String(s).replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim().replace(/&/g, "&amp;").replace(/</g, "&lt;");
const tag = (sp) => (sp ? `<span class="t tgt">TARGET</span>` : `<span class="t gen">ANY QUESTION</span>`);
const EASY = new Set(["Kachow!", "Blue · Yellow · Black · Green · Red", "Avocado · Cucumber · Crab", "Heath Ledger · Joaquin Phoenix · Jared Leto", "Park Place · Boardwalk"]);
const typeTag = (q) => (EASY.has(q.answer) ? `<span class="t easy">EASY</span>` : tag(q.specific));

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: A4; margin: 14mm 12mm; }
body { font-family: "DejaVu Sans", Helvetica, Arial, sans-serif; color: #2a1810; font-size: 11.5pt; }
h1 { color: #8e1b2e; font-size: 22pt; margin: 0 0 2mm; }
h2 { color: #8e1b2e; font-size: 15pt; border-bottom: 2px solid #f2b33d; padding-bottom: 1mm; margin: 7mm 0 3mm; }
.sub { color: #7a5a40; margin-bottom: 4mm; }
.q { display: grid; grid-template-columns: 9mm 1fr; gap: 2mm; padding: 2.2mm 0; border-bottom: 1px solid #eadbc4; break-inside: avoid; }
.n { font-weight: 700; font-size: 14pt; color: #8e1b2e; }
.a { font-weight: 700; font-size: 12.5pt; }
.ans { margin-top: 0.8mm; }
.ans b { color: #8e1b2e; }
.t { font-size: 8.5pt; font-weight: 700; padding: 0.3mm 2mm; border-radius: 3mm; margin-left: 2mm; white-space: nowrap; }
.tgt { background: #fde3c8; } .gen { background: #d7f0ec; } .easy { background: #dcf3d6; }
table { border-collapse: collapse; width: 100%; } td { padding: 1.6mm 2mm; border-bottom: 1px solid #eadbc4; vertical-align: top; }
td:first-child { font-weight: 700; color: #8e1b2e; width: 9mm; }
.pb { break-before: page; }
</style></head><body>
<h1>Friendsgiving Games: Host Answer Sheet</h1>
<div class="sub">For the host only. Points: Blur ${C.BLUR_MAX_POINTS}→1 · Password ${C.PASSWORD_POINTS} (+${C.PASSWORD_ONE_CLUE_BONUS} if guessed on the first clue) · Close Enough ${C.PRECISION_POINTS} · Reverse Quiz ${C.REVERSE_POINTS} (+1 funniest bonus)</div>

<h2>Reverse Quiz (shown on screen → official question)</h2>
${C.REVERSE_QUIZ.map((q, i) => `<div class="q"><div class="n">${i + 1}</div><div><div class="a">${esc(q.answer)} ${typeTag(q)}</div><div class="ans"><b>Q:</b> ${esc(q.question)}</div></div></div>`).join("")}

<h2 class="pb">Blurry Reveal (${C.BLUR_SECONDS}s each)</h2>
<table>${C.BLUR_IMAGES.map((b, i) => `<tr><td>${i + 1}</td><td><b>${esc(b.answer)}</b></td><td>${b.mode === "pixel" ? "Pixelated" : b.mode === "blur" ? "Blurred" : "Tiles"}</td></tr>`).join("")}</table>

<h2>Password</h2>
<table>${C.PASSWORD_WORDS.map((w, i) => `<tr><td>${i + 1}</td><td><b>${esc(w)}</b></td></tr>`).join("")}</table>
<div class="sub" style="margin-top:2mm">Spares: ${C.PASSWORD_SPARES.map(esc).join(" · ")}</div>

<h2>Close Enough</h2>
<table>${C.PRECISION_CHALLENGES.map((c) => `<tr><td>${c.id}</td><td><b>${esc(c.name)}</b><br>${esc(c.rules)}</td><td>${c.kind === "target" ? `Target: ${c.target} ${c.unit}` : c.kind === "halves" ? "Smallest difference" : `Random ${C.TIMER_MIN}–${C.TIMER_MAX}s`}</td></tr>`).join("")}</table>

<h2>Hold My Gravy</h2>
<table>${C.PHYSICAL_CHALLENGES.map((c, i) => `<tr><td>${i + 1}</td><td><b>${esc(c.name)}</b><br>${esc(c.rules)}<br><i>Props: ${esc(c.props)}</i></td></tr>`).join("")}</table>
</body></html>`;

writeFileSync("/tmp/answers.html", html);
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage();
await p.goto("file:///tmp/answers.html");
await p.pdf({ path: "/home/aravind.segu/friendsgiving-games/host_answers.pdf", format: "A4", printBackground: true });
await p.setViewportSize({ width: 900, height: 1270 });
await p.screenshot({ path: "shots/answers-p1.png" });
await b.close();
console.log("ok", C.REVERSE_QUIZ.length, "quiz items");
