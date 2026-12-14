const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push("console: " + message.text()); });
  try {
    await page.goto("https://dvoltty.github.io/concord-ai-by-dima/?smoke=" + Date.now(), { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(6500);
    const initial = await page.evaluate(() => ({
      title: document.title,
      ready: document.readyState,
      splash: ["concordSplash", "dima-brand-splash"].map(id => {
        const el = document.getElementById(id);
        return el ? { id, display: getComputedStyle(el).display, visibility: getComputedStyle(el).visibility, pointerEvents: getComputedStyle(el).pointerEvents } : null;
      }),
      center: (() => { const el = document.elementFromPoint(innerWidth / 2, 110); return el ? { tag: el.tagName, id: el.id, cls: String(el.className || ""), pointerEvents: getComputedStyle(el).pointerEvents } : null; })()
    }));
    console.log("INITIAL", JSON.stringify(initial));
    await page.locator('#publicActions [data-view="signin"]').click({ timeout: 10000 });
    await page.waitForTimeout(500);
    const signInVisible = await page.locator("#authPage").isVisible();
    const formVisible = await page.locator("#concordAuthForm").isVisible();
    if (!signInVisible || !formVisible) throw new Error("Sign in button did not open the sign-in form.");
    await page.locator("#switchSignup").click({ timeout: 10000 });
    if (!(await page.locator("#concordAuthForm").isVisible())) throw new Error("Create-account switch did not render the form.");
    await page.locator("#switchLogin").click({ timeout: 10000 });
    if (!(await page.locator("#concordAuthForm").isVisible())) throw new Error("Sign-in switch did not render the form.");
    await page.locator("#brandHome").click({ timeout: 10000 });
    if (!(await page.locator("#publicPage").isVisible())) throw new Error("Brand home navigation did not return to the public page.");
    await page.locator('.hero-buttons [data-view="signup"]').first().click({ timeout: 10000 });
    if (!(await page.locator("#concordAuthForm").isVisible())) throw new Error("Hero create-account button did not open sign-up.");
    if (errors.length) throw new Error("Browser JavaScript errors: " + errors.join(" | "));
    console.log("PASS: sign-in, sign-up switch, return home, and hero CTA are clickable in Chromium.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
