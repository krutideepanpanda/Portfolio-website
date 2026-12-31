const puppeteer = require("puppeteer"),
  assert = require("node:assert/strict");
const url =
  process.env.PARTY_URL ||
  require("node:url").pathToFileURL(
    require("node:path").resolve("_site/party/index.html"),
  ).href;
(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const errors = [];
    async function page(name, width) {
      const p = await browser.newPage();
      p.setDefaultTimeout(8000);
      p.on("pageerror", (e) => {
        console.error(e);
        errors.push(String(e));
      });
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      await p.setViewport({ width, height: 800 });
      await p.goto(url);
      await p.type("[name=name]", name);
      return p;
    }
    const click = async (p, a) => {
      await p.bringToFront();
      await p.click('button[value="' + a + '"]');
    };
    const h = await page("Host", 320),
      all = [h];
    await click(h, "host");
    const code = (await h.$eval("article", (e) => e.innerText)).match(
      /\d{6}/,
    )[0];
    const read = async (p) => {
      await p.bringToFront();
      await p.waitForFunction(() => document.querySelector("#out")?.value);
      return p.$eval("#out", (e) => e.value);
    };
    const paste = async (p, v) => {
      await p.bringToFront();
      await p.$eval(
        "#in",
        (e, v) => {
          e.closest("details").open = true;
          e.value = v;
        },
        v,
      );
      await click(p, "paste");
    };
    for (const width of [768, 1440, 375]) {
      console.log("Joining", width);
      const p = await page("Guest" + width, width);
      all.push(p);
      await click(h, "invite");
      await p.bringToFront();
      await p.type("[name=key]", code);
      await click(p, "join");
      await paste(p, await read(h));
      await paste(h, await read(p));
      await p.waitForSelector("[value=game0]", { timeout: 7000 });
    }
    for (const p of all)
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    for (const n of [2, 0, 1, 3, 4, 5]) {
      console.log("Starting", n);
      await click(h, "game" + n);
      if (n !== 5) await click(h, "start");
      for (const p of all)
        await p.waitForSelector(n === 5 ? "details" : "time", {
          timeout: 4000,
        });
      if (n === 2) {
        const cards = await Promise.all(
          all.map((p) =>
            p.$$eval("label input[type=checkbox]", (es) =>
              es.map((e) => e.parentElement.textContent.trim()),
            ),
          ),
        );
        assert.equal(new Set(cards.flat()).size, 52);
        await h.click("[name=c0]");
        await click(h, "play");
        await all[1].waitForSelector("[value=call]");
        await click(all[1], "call");
        await h.bringToFront();
        await h.waitForFunction(() =>
          document.body.innerText.includes("takes the pile"),
        );
      }
      if (n === 0) {
        await click(h, "advance");
        await click(h, "advance");
        await click(h, "advance");
        await click(h, "skip");
      }
      await click(h, "home");
      for (const p of all) await p.waitForSelector("[value=game0]");
    }
    assert.deepEqual(errors, []);
    console.log("Four peers, six games, 52 distinct cards, no browser errors");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
