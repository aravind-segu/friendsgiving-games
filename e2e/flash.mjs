import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto("http://localhost:8765/");
await p.evaluate(() => localStorage.setItem("friendsgiving-games-v1", JSON.stringify({
  teams: [{ name: "A", players: Array(6).fill(""), score: 0 }, { name: "B", players: Array(6).fill(""), score: 0 }], screen: "blur", blurIndex: 0, muted: true })));
await p.reload(); await p.waitForTimeout(800);
await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
const frames = await p.evaluate(() => new Promise((res) => {
  const out = [];
  const tick = () => {
    const img = document.querySelector("img");
    const tiles = document.querySelectorAll(".display.center").length; const cv = document.querySelector("canvas"); out.push(`tiles=${tiles} canvasFilter=${cv ? cv.style.filter : "none"}`);
    if (out.length < 20) requestAnimationFrame(tick); else res(out);
  };
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
  tick();
}));
console.log([...new Set(frames)].join("\n"));
await b.close();
