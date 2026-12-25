import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 900, height: 2600 } });
await p.goto("file:///tmp/answers.html");
await p.screenshot({ path: "shots/answers-full.png", fullPage: true });
await b.close();
