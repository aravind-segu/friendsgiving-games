import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const idx = [0, 2, 4]; // Haaland, Not Like Us, Raygun
const pages = await Promise.all(idx.map(async (i) => {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto("http://localhost:8765/");
  await p.evaluate((i) => localStorage.setItem("friendsgiving-games-v1", JSON.stringify({
    teams: [{ name: "A", players: ["","","","","",""], score: 0 }, { name: "B", players: ["","","","","",""], score: 0 }],
    screen: "blur", blurIndex: i, muted: true })), i);
  await p.reload(); await p.waitForTimeout(800);
  return p;
}));
for (const p of pages) await p.keyboard.press("Space");
const t0 = Date.now();
for (const s of [0, 10, 20, 30, 45]) {
  await new Promise((r) => setTimeout(r, Math.max(0, t0 + s * 1000 - Date.now())));
  await Promise.all(pages.map((p, k) => p.screenshot({ path: `shots/blur-${idx[k]}-${String(s).padStart(2, "0")}.png`, clip: { x: 58, y: 130, width: 1362, height: 806 } })));
  console.log("t", s);
}
await b.close();
