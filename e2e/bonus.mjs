import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const seed = (screen) => p.evaluate((screen) => localStorage.setItem("friendsgiving-games-v1", JSON.stringify({
  teams: [{ name: "Team A", players: ["Player 1","Player 2","Player 3","Player 4"], score: 0 }, { name: "Team B", players: ["Player 5","Player 6","Player 7","Player 8"], score: 0 }],
  screen, passwordIndex: 0, blurIndex: 0, reverseIndex: 0, muted: true })), screen);
const score = () => p.locator(".scorebar .pts").first().textContent();
await p.goto("http://localhost:8765/"); await seed("password"); await p.reload(); await p.waitForTimeout(900);
await p.getByRole("button", { name: /Guessed by Team A/ }).click(); await p.waitForTimeout(800);
console.log("password after guess:", await score());
await p.getByRole("button", { name: /ONE clue/ }).click(); await p.waitForTimeout(900);
console.log("password after bonus:", await score(), "| bonus button still there:", await p.getByRole("button", { name: /ONE clue/ }).count());
await p.screenshot({ path: "shots/pw-bonus.png" });
// leave and come back to same word: bonus must not be offered again
await p.keyboard.press("ArrowRight"); await p.waitForTimeout(300); await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(500);
console.log("bonus re-offered after revisit:", await p.getByRole("button", { name: /ONE clue/ }).count());
await seed("blur"); await p.reload(); await p.waitForTimeout(900);
console.log("blur intro rule:", await p.getByText(/3 → 2 → 1/).count() > 0);
await p.getByRole("button", { name: /Let's go/ }).click(); await p.waitForTimeout(4500);
console.log("blur award button:", await p.getByRole("button", { name: /^\+\d Team A/ }).first().textContent());
await seed("reverse"); await p.reload(); await p.waitForTimeout(900);
await p.getByRole("button", { name: /Let's go/ }).click(); await p.waitForTimeout(800);
console.log("reverse award button:", await p.getByRole("button", { name: /^\+\d Team A/ }).first().textContent());
await b.close();
