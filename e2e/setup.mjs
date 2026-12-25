import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto("http://localhost:8765/");
await p.evaluate(() => localStorage.clear());
await p.reload(); await p.waitForTimeout(1500);
await p.screenshot({ path: "shots/setup-teams.png" });
await b.close();
