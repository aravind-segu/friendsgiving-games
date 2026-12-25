import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto("http://localhost:8765/");
await p.evaluate(() => localStorage.setItem("friendsgiving-games-v1", JSON.stringify({
  teams: [{ name: "The Gravy Boats", players: Array(6).fill(""), score: 12 }, { name: "Stuffed & Dangerous", players: Array(6).fill(""), score: 9 }], screen: "home", homeSnapshot: [12, 9], muted: true })));
await p.reload(); await p.waitForTimeout(1800);
await p.screenshot({ path: "shots/home-nofeud.png" });
await b.close();
