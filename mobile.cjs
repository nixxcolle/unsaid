const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--deny-permission-prompts"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(4500);
    const click = (t) => p.getByText(t, { exact: true }).first().click();
    const label = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.goto("http://localhost:4179");
    await p.waitForTimeout(800);
    console.log(
      "animations",
      await p.evaluate(() =>
        document.getAnimations().map((a) => a.animationName),
      ),
    );
    await label("Menu");
    await click("Letters for Everyone");
    await p.fill('input[type="search"]', "mari");
    await label("React with heart");
    await label("Save letter");
    await click("Maya");
    await p.waitForSelector(".letter");
    await label("Save letter");
    await label("Read full letter");
    await label("Close");
    await label("Toggle theme");
    await label("Menu");
    await click("Random Letter");
    await click("Discover another");
    await click("Write to a stranger");
    await p.waitForSelector("textarea");
    await p.waitForSelector("text=Public · Letters for Everyone");
    await click("Dashboard");
    await p.locator("main").getByText("Settings", { exact: true }).click();
    await click("Edit profile");
    await p.fill("[name=username]", "testuser");
    await click("Save profile");
    await p.waitForSelector('a[href="/to/testuser"]');
    await p.click('a[href="/to/testuser"]');
    await p.context().clearPermissions();
    await click("Record voice");
    await p.waitForSelector("text=Microphone unavailable");
    console.log("denied ok");
  } finally {
    await b.close();
  }
})();
