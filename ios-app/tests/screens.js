const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const labels = require("../labels");
const { editions } = require("../content.json");
const etiquette = require("../etiquette");
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--no-sandbox"],
  });
  try {
    for (const [lang, t] of Object.entries(labels)) {
      const p = await browser.newPage({
        locale: lang === "zh" ? "zh-TW" : lang,
        viewport: { width: 390, height: 844 },
      });
      p.setDefaultTimeout(3500);
      const errors = [];
      p.on("pageerror", (e) => {
        console.error(e);
        errors.push(e);
      });
      await p.goto("http://127.0.0.1:8135");
      const click = (text) =>
        p.getByText(text, { exact: true }).first().click();
      const shot = async (name) => {
        if (process.env.SCREENSHOTS && lang === "en")
          await p.screenshot({
            path: process.env.SCREENSHOTS + "/" + name + ".png",
          });
      };
      await p
        .getByText(editions[lang].cities[0].name, { exact: true })
        .first()
        .waitFor();
      await shot("cities");
      if (process.env.SCREENSHOTS)
        await p.screenshot({
          path: `${process.env.SCREENSHOTS}/top-${lang}.png`,
        });
      // トップの3つの入口(Android 版と同じ):都市へ移動、願いごと、地域
      const door = (i) =>
        p.getByRole("button", {
          name: editions[lang].home.doors[i].replace("\n", " "),
          exact: true,
        });
      await door(0).click();
      await door(1).click();
      await p.getByText(t.half, { exact: true }).first().waitFor();
      await p.getByRole("tab", { name: t.cities }).click();
      await door(2).click();
      await p.getByPlaceholder(t.search).waitFor();
      await p.getByRole("tab", { name: t.cities }).click();
      // 巡る順番づくり:都市を選ぶと1日目の順番が出る(1日がはじめの選択)
      await click(t.planOpen + " ›");
      await click(editions[lang].cities[0].name);
      await p.getByText(t.day.replace("{n}", "1"), { exact: true }).waitFor();
      await p.getByText(t.planNote).waitFor();
      await click(t.half);
      await p.getByText(t.half, { exact: true }).first().waitFor();
      await shot("planner");
      await p.getByRole("tab", { name: t.cities }).click();
      await click(editions[lang].cities[0].name);
      await click(t.bite + " ›");
      await p.getByRole("button").nth(2).click();
      // 料理の写真(アプリに入れてある)が出て、AI の絵には札、写真には出典が付く
      await p.locator('img[src*="/bites/"]').first().waitFor();
      await p
        .getByText("AI illustration", { exact: true })
        .or(p.getByText(/Wikimedia Commons/))
        .first()
        .waitFor();
      await click("♡ " + t.save);
      await shot("spot");
      await p.reload();
      await click(t.saved);
      await p.getByText(/♥ /).first().click();
      await click("♥ " + t.remove);
      await click("‹ " + t.back);
      await p.getByText(t.empty).waitFor();
      await p.context().setOffline(true);
      await click(t.guide);
      await p
        .getByText(etiquette.cards[0][lang].title, { exact: true })
        .waitFor();
      await p.getByText(etiquette.intro[lang][0]).waitFor();
      await shot("guide");
      await p.context().setOffline(false);
      await click(t.spots);
      await p.getByPlaceholder(t.search).fill("Kiyomizudera");
      await click("Kiyomizudera Temple");
      await p.getByText("清水寺", { exact: true }).waitFor();
      await click(t.name + " ⌄");
      const other = lang === "en" ? labels.ko : labels.en;
      await click(other.name);
      await p.reload();
      await p.getByText(other.name + " ⌄").waitFor();
      assert.deepEqual(errors, []);
      console.log(lang, "OK");
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
