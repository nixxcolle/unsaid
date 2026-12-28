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
    await click("Love");
    await label("React with heart");
    await label("Save letter");
    await click("The spare key");
    await label("Close");
    await label("Toggle theme");
    await label("Menu");
    await click("Random Letter");
    await click("Discover another");
    await click("Write to a stranger");
    await p.waitForSelector("textarea");
    console.log("to", await p.locator("select").first().inputValue());
    await click("Demo dashboard");
    await click("Settings");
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
