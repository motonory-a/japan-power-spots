// お守り(2026-12-20 追加)の点検:マイお守り帳(端末の中だけ)・1年後のお知らせ(選んだときだけ)・画面の決まり。 node test/check_omamori.mjs
// 本物の通知や保存場所は使わない(偽物で確かめる)。AIも呼ばない。
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const O = await imp(p("src/omamori.js"));

// ---- 偽物の保存場所と通知 ----
const fakeStorage = () => { const m = new Map(); return { m, getItem: async (k) => (m.has(k) ? m.get(k) : null), setItem: async (k, v) => { m.set(k, v); } }; };
const fakeNotifier = (grant = true) => {
  const n = { asks: 0, scheduled: [], cancelled: [], seq: 0 };
  n.ask = async () => { n.asks++; return grant; };
  n.schedule = async (date, title, body) => { const id = `n${++n.seq}`; n.scheduled.push({ id, date, title, body }); return id; };
  n.cancel = async (id) => { n.cancelled.push(id); };
  return n;
};
const RES = { is_omamori: true, confidence: "high", type: { key: "kotsu", original: "交通安全" }, text: { original: "交通安全 御守", reading: "kōtsū anzen", meaning: "Traffic safety" }, shrine: { name: "○○神社", confidence: "medium" }, notes: [], unreadable: [] };
const NOW = new Date(2026, 11, 20, 9, 0, 0); // 2026-12-20 9:00(端末の時刻)
const texts = (e) => ({ title: "Your omamori", body: `About a year (${e.typeKey})` });

// 1. 日付の計算
check("1年後:2026-12-20 → 2027-12-20", O.returnDay("2026-12-20") === "2027-12-20");
check("1年後:2月29日 → 翌年2月28日(うるう年)", O.returnDay("2028-02-29") === "2029-02-28");
check("1か月後:1月31日 → 2月の末日", O.addMonths("2027-01-31", 1) === "2027-02-28" && O.addMonths("2028-01-31", 1) === "2028-02-29");
check("1か月前:3月31日 → 2月の末日", O.addMonths("2027-03-31", -1) === "2027-02-28");
const at = O.remindAt("2026-12-20");
check("お知らせは1年後の朝10時(端末の時刻)", at.getFullYear() === 2027 && at.getMonth() === 11 && at.getDate() === 20 && at.getHours() === 10 && at.getMinutes() === 0);
check("おかしい日付は計算しない", O.returnDay("2026/12/20") === null && O.remindAt("") === null);

// 2. 保存するもの(写真・端末の印は入れない)
{
  const st = fakeStorage(); const nt = fakeNotifier(); const book = O.makeBook(st, nt);
  const e = O.entryFromResult({ ...RES, image: "QUJDREVGRw==", base64: "QUJD", deviceId: "ol_secret" }, { lang: "en", now: NOW, id: "a1" });
  await book.add(e);
  const raw = st.m.get(O.BOOK_KEY);
  const saved = JSON.parse(raw)[0];
  check("保存:種類・文字・寺社名・受けた日が入る", saved.typeKey === "kotsu" && saved.textOriginal === "交通安全 御守" && saved.shrineName === "○○神社" && saved.receivedOn === "2026-12-20");
  check("保存:写真(base64)・端末の印は入らない", !/QUJD|ol_secret|image|base64|deviceId/.test(raw));
  check("保存:決まった欄だけ(余分な欄を捨てる)", Object.keys(saved).sort().join() === ["id", "savedAt", "receivedOn", "typeKey", "typeOriginal", "textOriginal", "reading", "meaning", "shrineName", "shrineConfidence", "lang", "reminderId"].sort().join());
  check("保存:お知らせは最初は入っていない(選んだときだけ)", saved.reminderId === null && nt.asks === 0 && nt.scheduled.length === 0);
  check("保存:知らない種類は「そのほか」、寺社名の信頼度が無ければ low", O.entryFromResult({ type: { key: "x" }, shrine: { name: "?" } }).typeKey === "other" && O.entryFromResult({ shrine: { name: "?" } }).shrineConfidence === "low");
  const st2 = fakeStorage(); st2.m.set(O.BOOK_KEY, "{壊れた");
  check("保存場所が壊れていても落ちない(空の帳面として扱う)", (await O.makeBook(st2, nt).list()).length === 0);
  const st3 = fakeStorage(); const b3 = O.makeBook(st3, nt);
  for (let i = 0; i < O.BOOK_MAX + 5; i++) await b3.add(O.entryFromResult(RES, { now: NOW, id: "x" + i }));
  check(`帳面は最大 ${O.BOOK_MAX} 件まで`, (await b3.list()).length === O.BOOK_MAX);
}

// 3. お知らせの予約と取り消し
{
  const st = fakeStorage(); const nt = fakeNotifier(); const book = O.makeBook(st, nt);
  await book.add(O.entryFromResult(RES, { lang: "en", now: NOW, id: "a1" }));
  let r = await book.setReminder("a1", true, { now: NOW, texts });
  check("予約:選んだときに初めて通知の許可を聞く", nt.asks === 1);
  check("予約:1年後の朝10時に1件だけ入る", r.ok && nt.scheduled.length === 1 && nt.scheduled[0].date.getTime() === O.remindAt("2026-12-20").getTime());
  check("予約:お知らせの文は画面の言語の文言を使う(種類入り)", nt.scheduled[0].title === "Your omamori" && nt.scheduled[0].body.includes("kotsu"));
  check("予約:お知らせの番号を帳面に覚える", (await book.list())[0].reminderId === "n1");
  r = await book.setReminder("a1", true, { now: NOW, texts });
  check("予約:2回押しても前のお知らせを取り消してから入れ直す(二重にならない)", nt.cancelled.includes("n1") && (await book.list())[0].reminderId === "n2");
  r = await book.setReminder("a1", false, { now: NOW });
  check("取り消し:入れてあったお知らせを取り消し、帳面からも消す", r.ok && nt.cancelled.includes("n2") && (await book.list())[0].reminderId === null);
  await book.setReminder("a1", true, { now: NOW, texts });
  const before = nt.scheduled.length;
  r = await book.shiftReceived("a1", -1, { now: NOW, texts });
  check("受けた日を1か月前にすると、お知らせも1か月前に入れ直す", r.ok && nt.cancelled.includes("n3") && nt.scheduled.length === before + 1 && nt.scheduled.at(-1).date.getMonth() === 10 && (await book.list())[0].receivedOn === "2026-11-20");
  r = await book.shiftReceived("a1", 2, { now: NOW, texts });
  check("受けた日を今日より先にはできない", r.ok === false && (await book.list())[0].receivedOn === "2026-11-20");
  const lastId = (await book.list())[0].reminderId;
  await book.remove("a1");
  check("削除:帳面から消すと、お知らせも取り消す", nt.cancelled.includes(lastId) && (await book.list()).length === 0);
}
{
  const st = fakeStorage(); const nt = fakeNotifier(false); const book = O.makeBook(st, nt);
  await book.add(O.entryFromResult(RES, { now: NOW, id: "b1" }));
  const r = await book.setReminder("b1", true, { now: NOW, texts });
  check("通知を許可しなかったら、予約しない(「iPhone の設定で許可できます」へ)", r.ok === false && r.reason === "denied" && nt.scheduled.length === 0 && (await book.list())[0].reminderId === null);
  const nt2 = fakeNotifier(); const b2 = O.makeBook(fakeStorage(), nt2);
  await b2.add({ ...O.entryFromResult(RES, { now: NOW, id: "c1" }), receivedOn: "2025-11-01" });
  const r2 = await b2.setReminder("c1", true, { now: NOW, texts });
  check("1年後がもう過ぎているときは、許可も聞かず予約もしない", r2.ok === false && r2.reason === "past" && nt2.asks === 0 && nt2.scheduled.length === 0);
}

// 3b. 2度押し・失敗・押し出し・壊れたデータ(品質テスト係 2026-12-20 追加)
{
  const slowAsk = (n) => { const a = n.ask; n.ask = async () => { await new Promise((r) => setTimeout(r, 5)); return a(); }; return n; };
  const nt = slowAsk(fakeNotifier()); const book = O.makeBook(fakeStorage(), nt);
  await book.add(O.entryFromResult(RES, { now: NOW, id: "d1" }));
  await Promise.all([book.setReminder("d1", true, { now: NOW, texts }), book.setReminder("d1", true, { now: NOW, texts })]);
  const live = nt.scheduled.map((x) => x.id).filter((id) => !nt.cancelled.includes(id));
  check("2度押し(同時):お知らせは1件だけ残り、帳面の番号と同じ", live.length === 1 && (await book.list())[0].reminderId === live[0], ` (残り ${live})`);
  await book.setReminder("d1", false, { now: NOW });
  check("2度押しのあと「取り消し」で、残るお知らせは0件", nt.scheduled.every((x) => nt.cancelled.includes(x.id)));
  const nt2 = fakeNotifier(); const b2 = O.makeBook(fakeStorage(), nt2);
  await Promise.all([b2.add(O.entryFromResult(RES, { now: NOW, id: "p1" })), b2.add(O.entryFromResult(RES, { now: NOW, id: "p2" }))]);
  check("同時に2件保存しても、両方残る(片方が消えない)", (await b2.list()).length === 2);
}
{
  const nt = fakeNotifier(); nt.schedule = async () => { throw new Error("schedule failed"); };
  const book = O.makeBook(fakeStorage(), nt);
  await book.add(O.entryFromResult(RES, { now: NOW, id: "f1" }));
  let r; try { r = await book.setReminder("f1", true, { now: NOW, texts }); } catch { r = "throw"; }
  check("通知の予約に失敗しても落ちず「入れられなかった」と返す", r !== "throw" && r.ok === false && r.reason === "failed" && (await book.list())[0].reminderId === null);
  const app = fs.readFileSync(p("App.js"), "utf8"); const { T } = await imp(p("src/i18n.js"));
  check("「入れられなかった」の一言が全言語にあり、画面で使う", /failed: "omaRemindFailed"/.test(app) && Object.values(T).every((L) => typeof L.omaRemindFailed === "string" && L.omaRemindFailed.length > 3));
}
{
  const nt = fakeNotifier(); const book = O.makeBook(fakeStorage(), nt);
  await book.add(O.entryFromResult(RES, { now: NOW, id: "oldest" }));
  await book.setReminder("oldest", true, { now: NOW, texts });
  for (let i = 0; i < O.BOOK_MAX; i++) await book.add(O.entryFromResult(RES, { now: NOW, id: "y" + i }));
  check(`${O.BOOK_MAX}件を超えて押し出された記録のお知らせも取り消す(帳面に無いのに鳴らない)`, !(await book.list()).some((x) => x.id === "oldest") && nt.cancelled.includes("n1"));
}
{
  const nt = fakeNotifier(); const book = O.makeBook(fakeStorage(), nt);
  await book.add(O.entryFromResult(RES, { now: NOW, id: "s1" }));
  await book.setReminder("s1", true, { now: NOW, texts });
  let r; for (let i = 0; i < 13; i++) r = await book.shiftReceived("s1", -1, { now: NOW, texts });
  const e = (await book.list())[0];
  check("受けた日を1年前までずらすと、お知らせは取り消され、理由(past)を返す", r.ok && r.reminder === "past" && e.receivedOn === "2025-11-20" && e.reminderId === null && nt.scheduled.every((x) => nt.cancelled.includes(x.id)));
}
{
  const st = fakeStorage(); st.m.set(O.BOOK_KEY, JSON.stringify([1, null, "x", { id: "ok1", receivedOn: "2026-12-01" }, { noId: true }]));
  check("保存データに記録でないものが混ざっていても、記録だけを出す(空の行を出さない)", (await O.makeBook(st, fakeNotifier()).list()).map((x) => x.id).join() === "ok1");
  check("実在しない日付(2026-13-40・2026-02-30)は計算しない", O.returnDay("2026-13-40") === null && O.addMonths("2026-02-30", 1) === null && O.returnDay("2028-02-29") === "2029-02-28");
  const app = fs.readFileSync(p("App.js"), "utf8");
  check("「保存」の2度押しを受け付けない(保存中・保存済みは何もしない)", /if \(savingOma\.current \|\| omaSaved\) return/.test(app));
}

// 4. 通知の許可はアプリを開いただけでは聞かない(お知らせを選んだときだけ)
const app = fs.readFileSync(p("App.js"), "utf8");
const dev = fs.readFileSync(p("src/omamoriDevice.js"), "utf8");
const scr = fs.readFileSync(p("src/OmamoriScreens.js"), "utf8");
const lib = fs.readFileSync(p("src/omamori.js"), "utf8");
check("通知の部品(expo-notifications)を読み込むのは src/omamoriDevice.js だけ", !/from "expo-notifications"/.test(app + scr + lib) && /from "expo-notifications"/.test(dev));
check("許可を聞く処理は notifier.ask の中だけ", (dev.match(/requestPermissionsAsync/g) || []).length === 1 && /async ask\(\)/.test(dev));
check("ask を呼ぶのは「お知らせを入れる」処理(setReminder)の中だけ", (lib.match(/notifier\.ask\(\)/g) || []).length === 1 && /async setReminder[\s\S]*notifier\.ask\(\)/.test(lib));
check("通知は端末の中で作る(日時指定・プッシュ用の番号を取らない)", /SchedulableTriggerInputTypes\.DATE/.test(dev) && !/getExpoPushTokenAsync|getDevicePushTokenAsync/.test(app + dev + scr + lib));
const boot = app.slice(app.indexOf("useEffect(() => { (async"), app.indexOf("})(); }, []);"));
check("App.js は起動時にお知らせも帳面も触らない(起動の処理に book が無い)", boot.length > 50 && !/book\.|notifier/.test(boot));
check("帳面の保存先は端末の中(AsyncStorage)。サーバーへ送らない", /@react-native-async-storage\/async-storage/.test(dev) && !/fetch\(|API_URL|readPhoto/.test(dev + lib + scr));
check("src/omamori.js は React Native の部品を読み込まない(テストで動かせる)", !/^import /m.test(lib));

// 5. 画面の決まり
const fn = (src, name) => { const i = src.indexOf(`function ${name}(`); const j = src.indexOf("\nexport function ", i + 10); return src.slice(i, j < 0 ? undefined : j); };
check("お守りの結果に:種類・文字・寺社名(断定しない)・持ち方/避けること/返納・文化の一言・保存", (() => { const b = fn(scr, "OmamoriResult"); return /omaTypeLabel/.test(b) && /omaTextLabel/.test(b) && /shrineLine\(/.test(b) && /<OmamoriGuide/.test(b) && /omaSave/.test(b) && /omaConfidence/.test(b); })());
check("案内(持ち方・避けること・返納・文化の一言)は辞書から出す", (() => { const b = fn(scr, "OmamoriGuide"); return /\.keep\[lang\]/.test(b) && /omaDont1/.test(b) && /omaReturnBody/.test(b) && /omaCulture/.test(b); })());
check("寺社名:high でも「確かめてください」、medium/low は「かもしれない」、空は「分からない」", /omaShrineHigh/.test(fn(scr, "shrineLine")) && /omaShrineMaybe/.test(fn(scr, "shrineLine")) && /omaShrineUnknown/.test(fn(scr, "shrineLine")) && /if \(!name\) return t\(lang, "omaShrineUnknown"\)/.test(scr));
check("「分からない」・電波なしのときの案内画面は通信しない", (() => { const b = fn(scr, "OmamoriManual"); return b.length > 100 && !/fetch|readPhoto|fetchStatus/.test(b) && /OMAMORI_TYPES/.test(b); })());
check("お守りの撮影の前に「受けたあと手元で撮る」の案内を出す", /if \(!omaMannersSeen\) \{ setScreen\("omamoriManners"\); return; \}/.test(app) && /\["omaManners1", "omaManners2", "omaManners3"\]/.test(app));
check("お守りも同意が無ければ同意の画面へ(撮る前に)", /const start = \(kind, what = "omikuji"\) => \{\s*setAfter\(kind\); setTarget\(what\);\s*if \(!consent\) \{ setScreen\("consent"\); return; \}/.test(app));
check("お守りの「分からない」はお守りの案内画面へ(回数は減らない文言)", /setScreen\(what === "omamori" \? "omamoriManual" : "manual"\)/.test(app) && /low_confidence: "omaLowConfidence"/.test(app) && /not_omamori: "omaNotOmamori"/.test(app));
check("帳面の画面に:受けた日・1年後のめやす・お知らせの入/切・削除", (() => { const b = fn(scr, "OmamoriBook"); return /omaReceived/.test(b) && /omaReturnBy/.test(b) && /omaRemindOn/.test(b) && /omaRemindOff/.test(b) && /omaDelete/.test(b) && /omaBookNote/.test(b); })());
check("ホームから「お守りを読み取る」「マイお守り帳」へ行ける", /t\(lang, "omaScan"\)/.test(app) && /t\(lang, "omaBook"\)/.test(app));
const { T } = await imp(p("src/i18n.js"));
check("撮影の案内(英語)に「受けたあと」「自分の手元」「授与所・拝殿ではなく」が入っている", /after you have received/.test(T.en.omaManners1) && /in your own hand/.test(T.en.omaManners1) && /juyosho/.test(T.en.omaManners1) && /main hall/.test(T.en.omaManners1));
check("撮影の案内(日本語)に「受けたあと」「手元」「授与所」「拝殿」が入っている", ["受けたあと", "手元", "授与所", "拝殿"].every((w) => T.ja.omaManners1.includes(w)));
check("撮影の案内に「写真は保存しない」が入っている(英・日)", /not saved/.test(T.en.omaManners3) && /保存しません/.test(T.ja.omaManners3));
done();
