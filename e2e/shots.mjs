import { chromium } from "playwright-core";
const URL = process.argv[2] || "http://localhost:4173/";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
const shot = async (n, wait = 900) => { await page.waitForTimeout(wait); await page.screenshot({ path: `shots/${n}.png` }); console.log("shot", n); };
const click = (text) => page.getByRole("button", { name: text }).first().click();
const home = async () => { await page.keyboard.press("h"); await page.waitForTimeout(700); };

await page.goto(URL);
await page.evaluate(() => localStorage.clear());
await page.reload();
await shot("01-setup-empty");
const inputs = page.locator("input");
await inputs.nth(0).fill("The Gravy Boats");
const p1 = ["Aravind", "Priya", "Sam", "Jordan"];
for (let i = 0; i < 4; i++) await inputs.nth(1 + i).fill(p1[i]);
await inputs.nth(5).fill("Stuffed & Dangerous");
const p2 = ["Raj", "Chris", "Tara", "Leo"];
for (let i = 0; i < 4; i++) await inputs.nth(6 + i).fill(p2[i]);
await shot("02-setup-filled", 300);
await click(/Let the games begin/);
await shot("03-home", 2200);

// Blur
await click(/Blurry Reveal/);
await shot("04-blur-start");
await page.keyboard.press("Space");
await page.waitForTimeout(6000);
await page.keyboard.press("Space");
await shot("05-blur-frozen", 600);
await click(/\+\d+ The Gravy Boats/);
await shot("06-blur-revealed", 2000);
await home();
await shot("07-home-after-points", 2400);

// Password
await click(/Password/);
await shot("08-password");
await click(/Guessed by Stuffed/);
await shot("09-password-guessed", 1600);
await home();

// Close Enough
await click(/Close Enough/);
await shot("10-close-boxes");
await page.locator("button", { hasText: /^2$/ }).first().click();
await page.waitForTimeout(1600);
const ce = page.locator("input");
await ce.nth(0).fill("13"); await ce.nth(1).fill("17");
await shot("11-close-skittles", 800);
await click(/Boxes/);
await page.locator("button", { hasText: /^7$/ }).first().click();
await page.waitForTimeout(1600);
await shot("12-timer-idle");
await page.keyboard.press("Enter");
await page.waitForTimeout(2200);
await page.keyboard.press("Space");
await page.waitForTimeout(3000);
await shot("13-timer-running", 0);
await page.keyboard.press("Space");
await page.getByRole("button", { name: "Priya" }).click();
await shot("14-timer-stopped", 700);
await click(/Add to The Gravy Boats/);
await shot("15-timer-leaderboard", 700);
await home();

// Reverse
await click(/Reverse Quiz/);
await shot("16a-reverse-intro");
await click(/Let's go/);
await shot("16-reverse");
await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowRight");
await page.waitForTimeout(800);
await page.keyboard.press("Enter");
await shot("17-reverse-revealed", 1800);
await home();

// Hold my gravy
await click(/Hold My Gravy/);
await shot("18-gravy");
await page.locator("button", { hasText: "Challenge 2" }).click();
await shot("19-gravy-open", 1200);
await home();

// Side quests
await click(/Side Quest Points/);
const sq = page.locator("input");
await sq.nth(0).fill("3"); await sq.nth(2).fill("6"); await sq.nth(7).fill("3");
await shot("23-quests", 400);
await click(/Submit points/);
await shot("24-quests-submitted", 900);
await home();
await shot("25-home-later", 2400);
await page.keyboard.press("?");
await shot("26-help", 500);
await page.keyboard.press("Escape");

// Final
await page.getByRole("button", { name: /DONE: Final reveal/ }).click();
await shot("27-done-confirm", 600);
await page.locator(".overlay").getByRole("button", { name: /Final reveal/ }).click();
await shot("28-final-roll", 1200);
await shot("29-final-winner", 6500);
console.log("ERRORS:", errors.length ? errors.join("\n") : "none");
await browser.close();
