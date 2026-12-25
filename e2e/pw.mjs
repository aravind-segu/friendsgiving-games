import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto("http://localhost:8765/");
await p.evaluate(() => localStorage.setItem("friendsgiving-games-v1", JSON.stringify({
  teams: [{ name: "Team A", players: ["Player 1","Player 2","Player 3","Player 4"], score: 0 }, { name: "Team B", players: ["Player 5","Player 6","Player 7","Player 8"], score: 0 }],
  screen: "password", passwordIndex: 0, muted: true })));
await p.reload(); await p.waitForTimeout(1000);
await p.getByRole("button", { name: /Start timer/ }).click();
await p.waitForTimeout(3200);
await p.screenshot({ path: "shots/pw-timer.png" });
await p.getByRole("button", { name: /Guessed by Team A/ }).click();
await p.waitForTimeout(1500);
// sample every frame after Next: is the card ever showing its back (rotated) with the new word?
const frames = await p.evaluate(() => new Promise((res) => {
  const out = [];
  const card = () => document.querySelector('[style*="preserve-3d"]');
  const tick = () => { const c = card(); out.push(c ? c.style.transform || "none" : "nocard"); if (out.length < 40) requestAnimationFrame(tick); else res(out); };
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
  tick();
}));
console.log("transforms after Next:", [...new Set(frames)].join(" | "));
await p.waitForTimeout(500);
await p.screenshot({ path: "shots/pw-next.png" });
console.log("timer text:", await p.locator(".display").filter({ hasText: /^0:\d\d$/ }).first().textContent());
await b.close();
