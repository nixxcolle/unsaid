const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  sharp = require("sharp");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 900 } });
    p.setDefaultTimeout(5000);
    const base = process.env.URL || "http://localhost:4179";
    const go = async (path) => {
        await p.goto(base + path);
        await p.waitForSelector("main h1");
      },
      btn = (name) => p.getByRole("button", { name, exact: true }).first(),
      click = async (name) => btn(name).click(),
      input = (name) => p.getByPlaceholder(name);
    p.on("pageerror", (err) => console.error(err));
    const shot = async (n) => {
      await p.waitForTimeout(380);
      await sharp(await p.screenshot())
        .resize(Math.min(870, p.viewportSize().width))
        .png()
        .toFile("node_modules/" + n + ".png");
    };
    await go("/letters");
    await shot("wallphone");
    await p.fill("[type=search]", "MaRI");
    assert.equal(await p.locator(".letter").count(), 2);
    await p.fill("[type=search]", "the long way");
    assert.equal(await p.locator(".letter").count(), 0);
    await go("/write");
    await p.waitForURL("**/login");
    await shot("sign");
    await click("Maya");
    await p.waitForURL("**/write");
    await p.waitForSelector("textarea");
    await shot("editphone");
    const name = p.locator("[name=recipientName]"),
      body = p.locator("textarea"),
      link = input("unsaid.app/to/risajune");
    await body.fill("quiet message");
    assert(await btn("Send Letter").isDisabled());
    await name.fill("Maria");
    await link.fill("https://bad.example/to/risajune");
    assert(await btn("Send Letter").isDisabled());
    await link.fill("unsaid.app/to/risajune");
    await click("Preview Letter");
    await p.waitForSelector("dialog h2");
    assert((await p.locator("dialog").innerText()).includes("Private"));
    await click("Close preview");
    await click("Send Letter");
    await go("/inbox");
    assert.equal(await p.getByText("quiet message").count(), 0);
    await go("/write");
    await name.fill("Maria");
    await body.fill("public message");
    await click("Send Letter");
    await p.getByText("View letter wall").click();
    await p.waitForSelector(".letter");
    assert.equal(await p.getByText("quiet message").count(), 0);
    await click("Save letter");
    await click("React with heart");
    assert.equal(
      await btn("React with heart")
        .innerText()
        .then((text) => parseInt(text, 10).toString()),
      "1",
    );
    await go("/saved");
    await p.getByText("public message").waitFor();
    await click("React with heart");
    assert.equal(
      await btn("React with heart")
        .innerText()
        .then((text) => parseInt(text, 10).toString()),
      "0",
    );
    await go("/settings");
    await click("Log out");
    await go("/inbox");
    await click("Risa June");
    await p.getByText("quiet message").waitFor();
    await go("/saved");
    await p.getByText("No saved letters yet").waitFor();
    await p.setViewportSize({ width: 1440, height: 920 });
    await go("/letters");
    await shot("wallbig");
    const headings = await p
      .locator(".letterText h3")
      .evaluateAll((nodes) =>
        nodes.slice(0, 3).map((el) => el.getBoundingClientRect().top),
      );
    assert(Math.max(...headings) - Math.min(...headings) < 1);
    await go("/write");
    await shot("editbig");
    console.log(
      "Public, private, search, login, reactions and bookmarks passed",
    );
  } finally {
    await b.close();
  }
})();
