// お守り(2026-12-20 代表の決定で追加)。電波なしで使う辞書と、「マイお守り帳」の決まり。
// このファイルは React Native の部品を読み込まない(テストでそのまま動かすため)。保存場所と通知は外から渡す(src/omamoriDevice.js)。
// 決まり:文化の案内として書く。ご利益・効き目を言い切らない(言い切りの禁止語は test/check_wording.mjs)。
// 種類の並びは、サーバーの OMAMORI_TYPE_KEYS と同じ(test/check_i18n.mjs が確かめる)。

const L7 = (en, ko, zhHant, zhHans, fr, es, ja) => ({ en, ko, "zh-Hant": zhHant, "zh-Hans": zhHans, fr, es, ja });

export const OMAMORI_TYPES = [
  { key: "kotsu", kanji: "交通安全", romaji: "kōtsū anzen",
    name: L7("Traffic safety", "교통안전", "交通安全", "交通安全", "Sécurité routière", "Seguridad vial", "交通安全(こうつうあんぜん)"),
    about: L7("A charm traditionally received when praying for safety on the road and while traveling.", "길 위와 여행 중의 안전을 빌 때 전통적으로 받는 부적입니다.", "傳統上在祈求行車與出行平安時求取的御守。", "传统上在祈求行车与出行平安时求取的御守。", "Une amulette traditionnellement reçue pour prier pour la sécurité sur la route et en voyage.", "Un amuleto que tradicionalmente se recibe al rezar por la seguridad en la carretera y en los viajes.", "道路や旅の安全を願うときに、昔から受けられているお守りです。"),
    keep: L7("Many people keep it in their car or bag.", "차 안이나 가방에 넣어 두는 사람이 많습니다.", "很多人會放在車上或包包裡。", "很多人会放在车上或包里。", "Beaucoup la gardent dans leur voiture ou leur sac.", "Mucha gente lo guarda en el coche o en el bolso.", "車の中やかばんに入れておく人が多いです。") },
  { key: "enmusubi", kanji: "縁結び", romaji: "en-musubi",
    name: L7("Good relationships (en-musubi)", "인연 맺기(엔무스비)", "結緣(戀愛・良緣)", "结缘(恋爱・良缘)", "Liens et rencontres (en-musubi)", "Lazos y encuentros (en-musubi)", "縁結び(えんむすび)"),
    about: L7("A charm traditionally received when praying for good connections, such as love, friendship and work.", "연애, 우정, 일 등 좋은 인연을 빌 때 전통적으로 받는 부적입니다.", "傳統上在祈求戀愛、友情、工作等良緣時求取的御守。", "传统上在祈求恋爱、友情、工作等良缘时求取的御守。", "Une amulette traditionnellement reçue pour prier pour de bons liens : amour, amitié, travail.", "Un amuleto que tradicionalmente se recibe al rezar por buenos lazos: amor, amistad, trabajo.", "恋愛・友人・仕事など、よいご縁を願うときに、昔から受けられているお守りです。"),
    keep: L7("Many people carry it in a bag or wallet.", "가방이나 지갑에 넣어 다니는 사람이 많습니다.", "很多人放在包包或錢包裡隨身攜帶。", "很多人放在包或钱包里随身携带。", "Beaucoup la portent dans un sac ou un portefeuille.", "Mucha gente lo lleva en el bolso o la cartera.", "かばんや財布に入れて持ち歩く人が多いです。") },
  { key: "yakuyoke", kanji: "厄除け", romaji: "yakuyoke",
    name: L7("Warding off misfortune (yakuyoke)", "액막이(야쿠요케)", "除厄", "除厄", "Éloigner le malheur (yakuyoke)", "Alejar la desgracia (yakuyoke)", "厄除け(やくよけ)"),
    about: L7("A charm traditionally received when praying to keep misfortune away. Many people receive one in their yakudoshi, ages traditionally seen as a time to be careful.", "불운을 멀리하기를 빌 때 전통적으로 받는 부적입니다. 조심해야 한다고 전통적으로 여겨지는 나이(야쿠도시)에 받는 사람이 많습니다.", "傳統上在祈求遠離災厄時求取的御守。很多人會在傳統上被認為需要小心的年齡(厄年)求取。", "传统上在祈求远离灾厄时求取的御守。很多人会在传统上被认为需要小心的年龄(厄年)求取。", "Une amulette traditionnellement reçue pour prier afin d’éloigner le malheur. Beaucoup en reçoivent une lors de leur yakudoshi, des âges où l’on dit traditionnellement qu’il faut être prudent.", "Un amuleto que tradicionalmente se recibe al rezar para alejar la desgracia. Mucha gente lo recibe en su yakudoshi, edades en las que tradicionalmente se dice que hay que tener cuidado.", "災いを遠ざけたいと願うときに、昔から受けられているお守りです。厄年(気をつけるとよいとされる年)に受ける人が多いです。"),
    keep: L7("Many people carry it with them.", "몸에 지니고 다니는 사람이 많습니다.", "很多人隨身攜帶。", "很多人随身携带。", "Beaucoup la portent sur eux.", "Mucha gente lo lleva consigo.", "身につけて持ち歩く人が多いです。") },
  { key: "gakugyo", kanji: "学業成就", romaji: "gakugyō jōju",
    name: L7("Study and exams", "학업 성취", "學業成就", "学业成就", "Études et examens", "Estudios y exámenes", "学業成就(がくぎょうじょうじゅ)"),
    about: L7("A charm traditionally received when praying for progress in studies and exams.", "공부와 시험의 성과를 빌 때 전통적으로 받는 부적입니다.", "傳統上在祈求學業與考試順利時求取的御守。", "传统上在祈求学业与考试顺利时求取的御守。", "Une amulette traditionnellement reçue pour prier pour la réussite des études et des examens.", "Un amuleto que tradicionalmente se recibe al rezar por el progreso en los estudios y los exámenes.", "勉強や試験がうまくいくよう願うときに、昔から受けられているお守りです。"),
    keep: L7("Many people keep it in a pencil case or school bag.", "필통이나 책가방에 넣어 두는 사람이 많습니다.", "很多人放在筆袋或書包裡。", "很多人放在笔袋或书包里。", "Beaucoup la gardent dans une trousse ou un cartable.", "Mucha gente lo guarda en el estuche o la mochila.", "筆箱や通学かばんに入れておく人が多いです。") },
  { key: "kenko", kanji: "健康祈願", romaji: "kenkō kigan / mubyō sokusai",
    name: L7("Good health", "건강 기원", "健康祈願", "健康祈愿", "Santé", "Salud", "健康祈願・無病息災(けんこうきがん・むびょうそくさい)"),
    about: L7("A charm traditionally received when praying for good health. It is not medical care; please see a doctor about your health.", "건강을 빌 때 전통적으로 받는 부적입니다. 의료가 아니므로 건강에 관해서는 의사와 상담해 주세요.", "傳統上在祈求身體健康時求取的御守。這不是醫療，健康問題請諮詢醫師。", "传统上在祈求身体健康时求取的御守。这不是医疗，健康问题请咨询医生。", "Une amulette traditionnellement reçue pour prier pour la santé. Ce n’est pas un soin médical ; pour votre santé, consultez un médecin.", "Un amuleto que tradicionalmente se recibe al rezar por la salud. No es atención médica; para tu salud, consulta a un médico.", "体が健やかであるよう願うときに、昔から受けられているお守りです。医療ではないので、体のことはお医者さんに相談してください。"),
    keep: L7("Many people carry it with them or keep it at home.", "몸에 지니거나 집에 두는 사람이 많습니다.", "很多人隨身攜帶或放在家裡。", "很多人随身携带或放在家里。", "Beaucoup la portent sur eux ou la gardent à la maison.", "Mucha gente lo lleva consigo o lo guarda en casa.", "身につけるか、家に置いておく人が多いです。") },
  { key: "shobai", kanji: "商売繁盛", romaji: "shōbai hanjō",
    name: L7("Business", "사업 번창", "生意興隆", "生意兴隆", "Commerce prospère", "Prosperidad del negocio", "商売繁盛(しょうばいはんじょう)"),
    about: L7("A charm traditionally received when praying for a business to do well.", "장사가 잘되기를 빌 때 전통적으로 받는 부적입니다.", "傳統上在祈求生意興隆時求取的御守。", "传统上在祈求生意兴隆时求取的御守。", "Une amulette traditionnellement reçue pour prier pour la bonne marche d’un commerce.", "Un amuleto que tradicionalmente se recibe al rezar para que un negocio vaya bien.", "商いがうまくいくよう願うときに、昔から受けられているお守りです。"),
    keep: L7("Many people keep it at their shop or workplace, or in a wallet.", "가게나 일터, 지갑에 두는 사람이 많습니다.", "很多人放在店裡、工作的地方或錢包裡。", "很多人放在店里、工作的地方或钱包里。", "Beaucoup la gardent dans leur boutique, sur leur lieu de travail ou dans un portefeuille.", "Mucha gente lo guarda en su tienda, en el trabajo o en la cartera.", "お店や職場、財布に置いておく人が多いです。") },
  { key: "anzan", kanji: "安産", romaji: "anzan",
    name: L7("Safe childbirth", "순산", "安產", "安产", "Accouchement serein", "Parto seguro", "安産(あんざん)"),
    about: L7("A charm traditionally received when praying for a safe childbirth. It is not medical care; please follow your doctor's advice.", "순산을 빌 때 전통적으로 받는 부적입니다. 의료가 아니므로 의사의 안내를 따라 주세요.", "傳統上在祈求平安生產時求取的御守。這不是醫療，請遵照醫師的指示。", "传统上在祈求平安生产时求取的御守。这不是医疗，请遵照医生的指示。", "Une amulette traditionnellement reçue pour prier pour un accouchement serein. Ce n’est pas un soin médical ; suivez les conseils de votre médecin.", "Un amuleto que tradicionalmente se recibe al rezar por un parto seguro. No es atención médica; sigue los consejos de tu médico.", "お産が無事であるよう願うときに、昔から受けられているお守りです。医療ではないので、お医者さんの指示に従ってください。"),
    keep: L7("Many people carry it with them during pregnancy.", "임신 중에 몸에 지니고 다니는 사람이 많습니다.", "很多人在懷孕期間隨身攜帶。", "很多人在怀孕期间随身携带。", "Beaucoup la portent sur elles pendant la grossesse.", "Mucha gente lo lleva consigo durante el embarazo.", "妊娠中に身につけておく人が多いです。") },
  { key: "katei", kanji: "家内安全", romaji: "kanai anzen",
    name: L7("Safety of the household", "가정 평안", "家內平安", "家内平安", "Paix du foyer", "Paz del hogar", "家内安全(かないあんぜん)"),
    about: L7("A charm traditionally received when praying for the safety and peace of a household.", "집안의 평안을 빌 때 전통적으로 받는 부적입니다.", "傳統上在祈求家人平安時求取的御守。", "传统上在祈求家人平安时求取的御守。", "Une amulette traditionnellement reçue pour prier pour la paix et la sécurité du foyer.", "Un amuleto que tradicionalmente se recibe al rezar por la paz y la seguridad del hogar.", "家族が無事に暮らせるよう願うときに、昔から受けられているお守りです。"),
    keep: L7("Many people keep it at home, in a clean place a little above eye level.", "집 안의 깨끗하고 눈높이보다 조금 높은 곳에 두는 사람이 많습니다.", "很多人放在家中乾淨、比視線稍高的地方。", "很多人放在家中干净、比视线稍高的地方。", "Beaucoup la gardent à la maison, dans un endroit propre un peu au-dessus du regard.", "Mucha gente lo guarda en casa, en un lugar limpio un poco por encima de la vista.", "家の中の、きれいで目線より少し高い所に置く人が多いです。") },
];
export const OTHER_OMAMORI = { key: "other", kanji: "", romaji: "",
  name: L7("Other / not sure", "기타 / 잘 모름", "其他/不確定", "其他/不确定", "Autre / incertain", "Otro / no seguro", "そのほか・分からない"),
  about: L7("We could not tell which kind this is. The general guidance below applies to most omamori. If you can, ask at the shrine or temple.", "어떤 종류인지 알 수 없었습니다. 아래의 일반적인 안내는 대부분의 오마모리에 해당합니다. 가능하면 신사나 절에 물어보세요.", "無法判斷是哪一種。下面的一般介紹適用於大多數御守。可以的話，請向神社或寺院詢問。", "无法判断是哪一种。下面的一般介绍适用于大多数御守。可以的话，请向神社或寺院询问。", "Nous n’avons pas pu savoir de quel type il s’agit. Le guide général ci-dessous vaut pour la plupart des omamori. Si possible, renseignez-vous au sanctuaire ou au temple.", "No pudimos saber de qué tipo es. La guía general de abajo sirve para la mayoría de los omamori. Si puedes, pregunta en el santuario o templo.", "どの種類かは分かりませんでした。下の一般的な案内は、たいていのお守りに当てはまります。できれば神社やお寺で聞いてみてください。"),
  keep: L7("Many people carry it in a bag or wallet, or keep it at home in a clean place.", "가방이나 지갑에 넣어 다니거나, 집 안의 깨끗한 곳에 두는 사람이 많습니다.", "很多人放在包包或錢包裡，或放在家中乾淨的地方。", "很多人放在包或钱包里，或放在家中干净的地方。", "Beaucoup la portent dans un sac ou un portefeuille, ou la gardent à la maison dans un endroit propre.", "Mucha gente lo lleva en el bolso o la cartera, o lo guarda en casa en un lugar limpio.", "かばんや財布に入れるか、家のきれいな所に置く人が多いです。") };

export const omamoriByKey = (k) => OMAMORI_TYPES.find((x) => x.key === k) || OTHER_OMAMORI;

// ---------------------------------------------------------------------------
// マイお守り帳(端末の中だけに保存。写真は入れない)
// ---------------------------------------------------------------------------
export const BOOK_KEY = "omamoriBook.v1";
export const BOOK_MAX = 200;
export const REMIND_HOUR = 10; // 1年後の朝10時(端末の時刻)に知らせる

const pad = (n) => String(n).padStart(2, "0");
export const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// 実在しない日付(2026-13-40 など。壊れた保存データ)は null にする(勝手に繰り越さない)
const parseDay = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
};

// 月をずらす(1月31日の1か月後は2月の末日。2月29日の1年後は2月28日)
export function addMonths(day, n) {
  const d = parseDay(day); if (!d) return null;
  const y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate();
  return isoDay(new Date(y, m, Math.min(d.getDate(), last)));
}
export const returnDay = (receivedOn) => addMonths(receivedOn, 12);
export const remindAt = (receivedOn) => { const d = parseDay(returnDay(receivedOn)); if (!d) return null; d.setHours(REMIND_HOUR, 0, 0, 0); return d; };

// 保存するのは、この形の欄だけ(写真・端末の印・位置は入れない)
const ENTRY_FIELDS = ["id", "savedAt", "receivedOn", "typeKey", "typeOriginal", "textOriginal", "reading", "meaning", "shrineName", "shrineConfidence", "lang", "reminderId"];
const cut = (s, n) => String(s ?? "").slice(0, n);
export function entryFromResult(result, { lang, now = new Date(), id } = {}) {
  const r = result || {};
  return {
    id: id || `om_${now.getTime().toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`,
    savedAt: now.toISOString(),
    receivedOn: isoDay(now),
    typeKey: OMAMORI_TYPES.some((x) => x.key === r.type?.key) ? r.type.key : "other",
    typeOriginal: cut(r.type?.original, 30),
    textOriginal: cut(r.text?.original, 200), reading: cut(r.text?.reading, 120), meaning: cut(r.text?.meaning, 400),
    shrineName: cut(r.shrine?.name, 60), shrineConfidence: ["high", "medium", "low"].includes(r.shrine?.confidence) ? r.shrine.confidence : "low",
    lang: cut(lang, 8), reminderId: null,
  };
}
const tidy = (e) => Object.fromEntries(ENTRY_FIELDS.map((k) => [k, e?.[k] ?? (k === "reminderId" ? null : "")]));

// storage:{ getItem(key), setItem(key, value) }(AsyncStorage と同じ形)
// notifier:{ ask() → true/false, schedule(date, title, body) → id, cancel(id) }(expo-notifications を包んだもの)
export function makeBook(storage, notifier) {
  // 中身が「お守りの記録」の形でないもの(数字・null・文字だけ)は捨てる(壊れた保存データで空の行を出さない)
  const load = async () => {
    try { const v = JSON.parse((await storage.getItem(BOOK_KEY)) || "[]"); return Array.isArray(v) ? v.filter((x) => x && typeof x === "object" && x.id).map(tidy) : []; } catch { return []; }
  };
  const cancel = async (e) => { if (e?.reminderId) { try { await notifier.cancel(e.reminderId); } catch {} } };
  // 最大件数を超えて押し出される記録は、入れてあったお知らせも取り消す(帳面に無いのに1年後に鳴らないように)
  const save = async (list) => {
    for (const e of list.slice(BOOK_MAX)) await cancel(e);
    const kept = list.slice(0, BOOK_MAX).map(tidy);
    await storage.setItem(BOOK_KEY, JSON.stringify(kept)); return kept;
  };
  // 帳面の操作は1つずつ順に行う(ボタンの2度押しで、お知らせが二重に入って取り消せなくなるのを防ぐ)
  let queue = Promise.resolve();
  const one = (fn) => { const r = queue.then(fn, fn); queue = r.catch(() => {}); return r; };

  const inner = { async setReminder(id, on, { now = new Date(), texts } = {}) {
    const list = await load(); const e = list.find((x) => x.id === id); if (!e) return { ok: false, reason: "missing", list };
    if (!on) { await cancel(e); e.reminderId = null; return { ok: true, list: await save(list) }; }
    const at = remindAt(e.receivedOn);
    if (!at || at.getTime() <= now.getTime()) return { ok: false, reason: "past", list };
    if (!(await notifier.ask())) return { ok: false, reason: "denied", list };
    await cancel(e); e.reminderId = null;
    const t = typeof texts === "function" ? texts(e) : texts || {};
    // 予約に失敗したら、落ちずに「入れられなかった」と返す(前のお知らせは取り消し済みなので、帳面も「なし」にそろえる)
    try { e.reminderId = await notifier.schedule(at, t.title || "", t.body || ""); }
    catch { return { ok: false, reason: "failed", list: await save(list) }; }
    return { ok: true, at, list: await save(list) };
  } };
  const setReminder = (...a) => inner.setReminder(...a);

  return {
    list: () => one(load),
    add: (entry) => one(async () => { const list = await load(); return save([tidy(entry), ...list.filter((x) => x.id !== entry.id)]); }),
    // 削除するときは、入れてあったお知らせも取り消す
    remove: (id) => one(async () => { const list = await load(); await cancel(list.find((x) => x.id === id)); return save(list.filter((x) => x.id !== id)); }),
    // 受けた日を1か月ずつずらす(今日より先・3年より前にはしない)。お知らせが入っていれば入れ直す
    shiftReceived: (id, months, { now = new Date(), texts } = {}) => one(async () => {
      const list = await load(); const e = list.find((x) => x.id === id); if (!e) return { ok: false, list };
      const next = addMonths(e.receivedOn, months);
      if (!next || next > isoDay(now) || next < addMonths(isoDay(now), -36)) return { ok: false, list };
      e.receivedOn = next;
      if (e.reminderId) {
        await cancel(e); e.reminderId = null; await save(list);
        const res = await setReminder(id, true, { now, texts });
        // 日付は変わった。お知らせを入れ直せなかったとき(1年後がもう過ぎた等)は、その理由も返す
        return { ok: true, reminder: res.ok ? "moved" : res.reason, list: await load() };
      }
      return { ok: true, list: await save(list) };
    }),
    // お知らせ:ユーザーが選んだときだけ。通知の許可もこのときに初めて聞く
    setReminder: (id, on, opts) => one(() => setReminder(id, on, opts)),
  };
}
