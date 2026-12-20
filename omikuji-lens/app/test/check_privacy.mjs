// プライバシーポリシー(legal/privacy.html)が7言語そろい、決まったことが正確に書いてあるかを確かめる。 node test/check_privacy.mjs
// 決定 2026-12-20(代表「1〜7 おすすめでOK」の2・3):
//  ・問い合わせ先は info@ryuride.co.jp(当初 akimoto@ で確定 → 同日、代表の全体方針で info@ に変更)
//  ・写真は当社サーバーに保存しない
//  ・Anthropic は API の入力と出力を受け取り(作成)から30日以内に自動で削除する。ただし利用規約違反の調査や法律で必要な場合などは長く保持されることがある
//    出典 https://privacy.claude.com/en/articles/7996866 (2026-12-20 確認。この出典では「学習に使わない」は確認できなかったので書かない)
import fs from "fs";
import { base, checker } from "./_root.mjs";
const { check, done } = checker();
const SRC = "https://privacy.claude.com/en/articles/7996866";
const MAIL = "info@ryuride.co.jp";
const html = fs.readFileSync(base("legal/privacy.html"), "utf8");

const NEED = {
  en: { store: /We do not store your photo/, days: /deletes API inputs and outputs within 30 days of receiving or generating them/, longer: /keep them longer when needed to enforce its Usage Policy/, law: /required by law/ },
  ja: { store: /当社は写真を保存しません/, days: /入力と出力は、受け取りまたは作成から30日以内に自動で削除/, longer: /利用規約(\(Usage Policy\))?違反の調査[^。]*より長く保持されることがあります/, law: /法律で求められる場合/ },
  ko: { store: /저희는 사진을 저장하지 않습니다/, days: /입력과 출력은 받거나 생성한 날부터 30일 이내에 자동으로 삭제/, longer: /이용 정책\(Usage Policy\) 위반 조사[^.]*더 오래 보관될 수 있습니다/, law: /법률상 필요한 경우/ },
  "zh-Hant": { store: /本公司不保存照片/, days: /輸入與輸出，會在接收或產生後 30 天內自動刪除/, longer: /使用政策\(Usage Policy\)[^。]*可能會保留更久/, law: /法律要求時/ },
  "zh-Hans": { store: /本公司不保存照片/, days: /输入与输出，会在接收或生成后 30 天内自动删除/, longer: /使用政策\(Usage Policy\)[^。]*可能会保留更久/, law: /法律要求时/ },
  fr: { store: /Nous ne conservons pas votre photo/, days: /entrées et sorties de l’API sont supprimées automatiquement dans les 30 jours/, longer: /conserver plus longtemps lorsque cela est nécessaire pour faire respecter sa politique d’utilisation/, law: /lorsque la loi l’exige/ },
  es: { store: /No guardamos tu foto/, days: /entradas y salidas de la API se eliminan automáticamente dentro de los 30 días/, longer: /conservarlas más tiempo cuando sea necesario para hacer cumplir su Política de uso/, law: /cuando lo exija la ley/ },
};
const WANT = Object.keys(NEED);
const sections = {};
for (const m of html.matchAll(/<section id="([^"]+)" lang="([^"]+)">([\s\S]*?)<\/section>/g)) if (m[1] === m[2]) sections[m[1]] = m[3];
check("7言語(英・日・韓・繁中・簡中・仏・西)の節がそろっている", WANT.every((l) => sections[l]) && Object.keys(sections).length === 7, `(今は ${Object.keys(sections).join(",")})`);
check("先頭に7言語へ飛べる案内がある", WANT.every((l) => html.includes(`href="#${l}"`)));
for (const l of WANT) {
  const s = sections[l] || "";
  const text = s.replace(/<[^>]+>/g, " ");
  check(`${l}:写真を当社サーバーに保存しない`, NEED[l].store.test(text));
  check(`${l}:Anthropic は30日以内に自動で削除する`, NEED[l].days.test(text) && /Anthropic/.test(text));
  check(`${l}:利用規約違反の調査などで長く保持されることがある`, NEED[l].longer.test(text));
  check(`${l}:法律で必要な場合も長く保持されることがある`, NEED[l].law.test(text));
  check(`${l}:出典(${SRC})へのリンクがある`, s.includes(`href="${SRC}"`));
  check(`${l}:問い合わせ先が ${MAIL}`, s.includes(`href="mailto:${MAIL}"`));
  check(`${l}:最終更新の日付がある`, /2026/.test(text));
}
// お守り(2026-12-20 追加):写真はおみくじと同じ扱い・マイお守り帳は端末の中だけ・お知らせは選んだときだけ・回数は合算
const OMA = {
  en: [/Photos of omamori \(charms\) are handled in the same way as omikuji photos/, /My Omamori Book is saved only on your device/, /no photo is saved/, /Return reminders are set only if you turn them on/, /counted together/],
  ja: [/お守りの写真も、おみくじの写真と同じ扱い/, /マイお守り帳は、お使いの端末の中だけに保存/, /写真も保存しません/, /ご自身でオンにしたときだけ/, /おみくじとお守りを合わせて数えます/],
  ko: [/오마모리\(부적\) 사진도 오미쿠지 사진과 똑같이/, /기기 안에만 저장/, /사진도 저장하지 않습니다/, /켰을 때만 설정/, /합쳐서 셉니다/],
  "zh-Hant": [/御守的照片與御神籤的照片處理方式相同/, /只保存在您的裝置中/, /也不保存照片/, /只在您開啟時才會設定/, /合併計算/],
  "zh-Hans": [/御守的照片与签纸的照片处理方式相同/, /只保存在您的设备中/, /也不保存照片/, /只在您开启时才会设定/, /合并计算/],
  fr: [/Les photos d’omamori \(amulettes\) sont traitées comme les photos d’omikuji/, /enregistré uniquement sur votre appareil/, /aucune photo n’est enregistrée/, /que si vous les activez/, /comptées ensemble/],
  es: [/Las fotos de omamori \(amuletos\) se tratan igual que las fotos de omikuji/, /se guarda solo en tu dispositivo/, /no se guarda ninguna foto/, /solo se programan si los activas/, /se cuentan juntas/],
};
for (const l of WANT) {
  const text = (sections[l] || "").replace(/<[^>]+>/g, " ");
  const miss = OMA[l].filter((r) => !r.test(text)).map((r) => r.source);
  check(`${l}:お守り(写真の扱い・帳面は端末の中だけ・お知らせは選んだときだけ・回数の合算)`, miss.length === 0, `\n    抜け: ${miss.join(" / ")}`);
}
const mails = [...html.matchAll(/mailto:([^"]+)"/g)].map((m) => m[1]);
check(`問い合わせ先は ${MAIL} だけ(ほかの宛先が無い)`, mails.length >= 7 && mails.every((m) => m === MAIL), `(${[...new Set(mails)].join(",")})`);
// 利用規約の問い合わせ先も同じ。古い宛先(akimoto@)が omikuji-lens/ の中に残っていないこと
const terms = fs.readFileSync(base("legal/terms.html"), "utf8");
const tm = [...terms.matchAll(/mailto:([^"]+)"/g)].map((m) => m[1]);
check(`利用規約の問い合わせ先も ${MAIL} だけ`, tm.length >= 2 && tm.every((m) => m === MAIL), `(${[...new Set(tm)].join(",")})`);
const OLD = "akimoto" + "@ryuride.co.jp";
const left = [];
const walk = (dir, rel) => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
  if (["node_modules", ".expo", "dist", "ios", "android"].includes(e.name)) continue;
  const f = dir + "/" + e.name, r = rel + "/" + e.name;
  if (e.isDirectory()) walk(f, r); else if (/\.(html|js|mjs|json|md|toml|txt)$/.test(e.name) && fs.readFileSync(f, "utf8").includes(OLD)) left.push(r);
} };
walk(base("."), "omikuji-lens");
check("古い問い合わせ先が omikuji-lens/ のどこにも残っていない", left.length === 0, `\n    残り: ${left.join(", ")}`);
// 出典で確認できなかったこと(AIの学習に使う/使わない)は書かない
const TRAIN = /\btrain|学習|학습|訓練|训练|entraîn|entren/i;
check("出典で確認できない「AIの学習」の話を書いていない", !TRAIN.test(html.replace(/<[^>]+>/g, " ")));
done();
