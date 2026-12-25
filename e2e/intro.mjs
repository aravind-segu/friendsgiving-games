import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto("http://localhost:8765/");
await p.evaluate(() => localStorage.setItem("friendsgiving-games-v1", JSON.stringify({
  teams: [{ name: "Team A", players: Array(6).fill(""), score: 0 }, { name: "Team B", players: Array(6).fill(""), score: 0 }], screen: "home", muted: true })));
await p.reload(); await p.waitForTimeout(1200);
await p.getByRole("button", { name: /Blurry Reveal/ }).click();
await p.waitForTimeout(1500); await p.screenshot({ path: "shots/blur-intro.png" });
await p.getByRole("button", { name: /Let's go/ }).click();
await p.waitForTimeout(400); await p.screenshot({ path: "shots/blur-countdown.png" });
await p.waitForTimeout(4000); await p.screenshot({ path: "shots/blur-running.png" });
await p.keyboard.press("ArrowRight"); await p.waitForTimeout(700); await p.screenshot({ path: "shots/blur-next-cover.png" });
await b.close();
