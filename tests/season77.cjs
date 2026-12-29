// Run with Playwright and Chromium. No HTTP requests leave the test.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
process.chdir(path.join(__dirname, '..'));
const base = 'https://motonory-a.github.io/japan-power-spots/';
const root = base + 'season/';
const langs = {ja:'', en:'en/', 'zh-Hant':'zh/', ko:'ko/', fr:'fr/', es:'es/'};
const files = ['', ...['01','02','03','04','05','06','16','07','08','09','10','11','12','13','14','15','17','18','19','20'].map(n => '2027-'+n+'.html')];
const href = (dir, file) => root + dir + (file || (dir ? 'index.html' : ''));
const expected = Object.values(langs).flatMap(dir => files.map(file => href(dir,file)));
const listed = JSON.parse(execFileSync('python3', ['scripts/season_links.py','season/index.html']));
assert.deepEqual([root, ...listed.map(n => root+n)].sort(), [...expected].sort());
const xml = fs.readFileSync('sitemap.xml','utf8');
assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
  .filter(url => url.startsWith(root)).sort(), [...expected].sort());

// Month names move before or after the day. Preserve order of days, times and amounts.
function numbers(s) {
  const t = s.normalize('NFKC').replace(/(\d),(?=\d{3})/g,'$1')
    .replace(/3月21日|3월 21일|March 21|21 mars|21 de marzo/g,'03-21 ')
    .replace(/(\d{1,2})時(\d{2})分/g,'$1:$2')
    .replace(/(?<!\d)1[월月]|January|janvier|enero/g,'JAN')
    .replace(/(?<!\d)2[월月]|February|février|febrero|二月(?!堂)|이월(?!당)/g,'FEB');
  return [(t.match(/JAN|FEB/g)||[]), (t.match(/\d+:\d+|\d+/g)||[])];
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, args:['--disk-cache-size=1']});
  try {
    const page = await browser.newPage({serviceWorkers:'block'});
    await page.route('**/*', route => {
      const url = route.request().url();
      if (!url.startsWith(root)) return route.abort();
      const file = url.slice(base.length) + (url.endsWith('/')?'index.html':'');
      return route.fulfill({path:file});
    });
    let layouts=0, questions=0, links=0, comparisons=0;
    for (const file of files) {
      let reference;
      for (const [lang,dir] of Object.entries(langs)) {
        const url = href(dir,file);
        await page.goto(url);
        const data = await page.evaluate(() => {
          const all = selector => [...document.querySelectorAll(selector)];
          const one = selector => document.querySelector(selector);
          const faq = one('[type="application/ld+json"]');
          const schema = faq && JSON.parse(faq.textContent);
          return {
            lang: document.documentElement.lang, title:document.title,
            canonical:one('[rel=canonical]').href,
            alt:all('[rel=alternate]').map(a=>[a.hreflang,a.href]),
            switcher:all('.languages a').map(a=>[a.lang,a.href]),
            selected:one('.languages [aria-current]').lang,
            home:one('header a').href, back:one('header a:last-child').href,
            manifest:one('link[rel=manifest]').href, pwa:document.body.lastElementChild.src,
            ga:document.head.firstElementChild.src, note:one('aside b')?.textContent,
            visible:all('details').map(d=>[d.firstElementChild.textContent,d.lastElementChild.textContent]),
            schema:schema && schema['@type']==='FAQPage' ?
              schema.mainEntity.map(x=>[x.name,x.acceptedAnswer.text]) : [],
            text:[document.title, one('meta[name=description]').content,
              ...all('main h1,main h2,main p,aside,summary,main a').map(e=>e.textContent)],
            anchors:all('main a').map(a=>a.href)
          };
        });
        assert.equal(data.lang,lang);
        // 文京区の2026年12月23日更新分。全言語が同じ誤りでも検出する。
        // 掲載順12・16・17の原稿番号は11・15・17。推定の確定表示を防ぐ。
        const copy = data.text.join(' ');
        if (!file) {
          assert.match(copy,/僧侶のみ|Only monks|僅限僧侶|승려만|seuls les moines|solo los monjes/);
          assert.match(copy,/護摩は中止|ritual is cancelled|護摩已取消|의식은 취소|plein air est annulé|cancela el ritual/);
        } else if (file === '2027-11.html') {
          assert.match(copy,/詳しい日程は公式案内|official notice for exact dates|詳細日期請查閱|자세한 일정은 공식|site officiel pour les dates|fechas exactas en el aviso/);
        } else if (file === '2027-15.html') {
          assert.match(copy,/17:20|17時20分/);
          assert.match(copy,/対象年の記載がない|gives no year|未註明年份|연도는 없습니다|sans préciser l’année|sin indicar el año/);
        } else if (file === '2027-17.html') {
          assert.match(copy,/受付予定|due to open|停車預約預計|10:00부터 예정|stationnement prévues|aparcamiento se prevén/);
          assert.ok(copy.includes('2027-02-01') && copy.includes('10:00'));
        }
        if (file === '2027-10.html') {
          for (const faq of [data.visible, data.schema]) {
            const tour = faq.filter(([,answer]) => answer.includes('2027-02-13'));
            assert.equal(tour.length, 1, url);
            assert.deepEqual(tour[0][1].match(/\b\d{2}:\d{2}\b/g), ['11:00','13:30'], url);
          }
        }
        assert.equal(data.selected,lang);
        assert.equal(data.canonical,url);
        assert.deepEqual(data.alt,Object.entries(langs).map(([code,d])=>[code,href(d,file)]));
        assert.deepEqual(data.switcher,data.alt);
        assert.equal(data.home,base+dir);
        assert.equal(data.back,root+dir);
        assert.equal(data.manifest,base+'manifest.webmanifest');
        assert.equal(data.pwa,base+'assets/js/pwa.js');
        assert.equal(data.ga,'https://www.googletagmanager.com/gtag/js?id=G-CX2WH9VGQ5');
        assert.equal(data.visible.length,file?3:0);
        assert.deepEqual(data.visible,data.schema);
        assert.doesNotMatch(data.text.join(' '),/20(?:1\d|2[0-6])年|202[0-6]\b/);
        if (file) {
          assert.ok(data.note);
          if (lang==='ja') assert.equal(data.note,'公式で確認');
          for (const summary of await page.locator('summary').all()) {
            await summary.click();
            assert.ok(await summary.evaluate(s=>s.parentElement.open));
            questions++;
          }
        } else assert.deepEqual(data.anchors,files.slice(1).map(f=>href(dir,f)));
        for (const link of data.anchors) {
          if (link.startsWith(root)) assert.ok(expected.includes(link),link);
          else if (link.startsWith(base)) assert.ok(link.startsWith(base+'#spot=osm-'),link);
          else assert.ok(link.startsWith('https://'),link);
        }
        const checked = {numbers:data.text.map(numbers), links:data.anchors.map(a=>a.replace(root+dir,root))};
        if (!reference) reference=checked;
        else {
          assert.deepEqual(checked,reference);
          comparisons++;
        }
        links+=data.anchors.length;
        for (const width of [360,393]) {
          await page.setViewportSize({width,height:800});
          for (const percent of [100,130]) {
            const errors=await page.evaluate(p=>{
              document.documentElement.style.fontSize=p+'%';
              scrollTo(0,0);
              const failed=[];
              if (document.documentElement.scrollWidth>innerWidth) failed.push('page');
              const buttons=[];
              for (const el of document.querySelectorAll('a, summary, p, aside, h1, h2')) {
                const r=el.getBoundingClientRect();
                if (!r.height || r.left<-.1 || r.right>innerWidth+.1 ||
                    (el.clientWidth && el.scrollWidth>el.clientWidth+1)) failed.push(el.outerHTML.slice(0,120));
                if (el.matches('a,summary')) {
                  if (r.height<43.9 || buttons.some(b=>r.left<b.right && r.right>b.left &&
                      r.top<b.bottom && r.bottom>b.top)) failed.push('tap '+el.textContent);
                  buttons.push(r);
                }
              }
              return failed;
            },percent);
            assert.deepEqual(errors,[],url+' '+width+' '+percent+' '+errors);
            if (process.env.SHOTS && percent===100 && (!file || file==='2027-07.html')) {
              await page.screenshot({path:path.join(process.env.SHOTS,lang+width+(file?'article':'index')+'.png')});
            }
            layouts++;
          }
        }
      }
      console.log(file||'index','OK');
    }
    console.log({layouts,questions,links,comparisons,sitemap:expected.length});
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
