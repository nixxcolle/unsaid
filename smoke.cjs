const { chromium } = require("playwright"),
  sharp = require("sharp");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.on("pageerror", (e) => console.log(e.message));
    const go = async (p) => {
      await page.goto("http://localhost:4179" + p);
      await page.waitForSelector("main h1");
      await page.evaluate(() => document.fonts.ready);
    };
    page.setDefaultTimeout(5000);
    await go("/login");
    await page.getByRole("button", { name: "Maya" }).click();
    await page.waitForURL("**/dashboard");
    for (const width of [1440, 390, 768, 320]) {
      await page.setViewportSize({ width, height: 940 });
      await go("/");
      await page.waitForTimeout(350);
      await sharp(await page.screenshot())
        .resize(Math.min(width, 930))
        .png()
        .toFile("node_modules/home" + width + ".png");
      for (const path of [
        "/",
        "/write",
        "/dashboard",
        "/inbox",
        "/letters",
        "/random",
        "/login",
        "/register",
        "/forgot-password",
        "/to/maya",
        "/saved",
        "/settings",
        "/profile",
      ]) {
        if (path != "/") await go(path);
        const overflow = await page.evaluate(() =>
          [...document.querySelectorAll("main *,header *")]
            .filter(
              (el) =>
                el.getBoundingClientRect().right > innerWidth + 3 &&
                el.clientWidth > 0,
            )
            .map((el) => el.tagName + "." + el.className)
            .slice(0, 5),
        );
        if (overflow.length) throw Error([width, path, overflow].join(" "));
      }
    }
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await go("/to/maya");
    const click = (t) => page.getByText(t, { exact: true }).first().click();
    await page.locator("textarea").fill("hello");
    await click("Dedicate a song");
    await click("Add song manually");
    await page.fill('[aria-label="Song title"]', "A test track");
    await page.fill('[aria-label="Artist"]', "A test artist");
    await click("Attach song");
    await click("Record voice");
    await page.waitForTimeout(700);
    await page.getByText(/Stop 0/).click();
    await page.waitForSelector("audio");
    await click("Preview Letter");
    await page.locator("dialog audio").waitFor();
    await page.keyboard.press("Escape");
    await click("Send Letter");
    await page.waitForSelector("text=Letter sent");
    await go("/inbox");
    await page.locator(".letterText").nth(1).click();
    await page.locator("dialog audio").evaluate((a) => a.play());
    await page.keyboard.press("Escape");
    await go("/register");
    await page.fill("[name=name]", "Demo User");
    await page.fill("[name=username]", "demo");
    await page.fill("[type=email]", "demo@example.com");
    await page.fill("[type=password]", "demo");
    await page.click("form button");
    await page.waitForURL("**/dashboard");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      return true;
    });
    await page.context().setOffline(true);
    await go("/to/demo");
    console.log("offline", await page.locator("h1").innerText());
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
