// 言い切りの禁止語の一覧(check_wording.mjs と check_store.mjs が使う)。ここだけを直せば両方に効く。
export const BANNED = {
  en: [/\byou will\b/i, /\bwill (bring|make|give|attract|protect)\b/i, /\bguarantee/i, /\bbrings? (you )?(good )?luck\b/i, /\blucky\b/i, /\bdefinitely\b/i, /\bcome true\b/i, /\bdestin(y|ed)\b/i, /\bbecome (rich|happy|lucky|successful|famous)\b/i, /\bmagic(al)? power/i, /\bprotects? you\b/i],
  ja: [/幸運になる/, /必ず/, /絶対/, /運が(上が|良くな|開)/, /開運/, /叶います/, /叶う/, /幸せになれ/, /保証/, /確実に/, /運命/, /になれます/],
  es: [/\bte traerá/i, /\bsin duda\b/i, /\bgarantiz/i, /\bbuena suerte\b/i, /\bse cumplirá/i, /\bserás/i],
  fr: [/\bvous allez\b/i, /\bgaranti/i, /\bporte-bonheur\b/i, /à coup sûr/i, /\bvous serez\b/i, /\bse réalisera\b/i],
  de: [/Glück bring/i, /\bgarantiert\b/i, /\bdu wirst\b/i, /\bganz sicher\b/i, /\bwird dir\b/i],
  ko: [/반드시/, /무조건/, /행운이/, /보장/, /틀림없이/],
  zh: [/一定會/, /必定/, /保證/, /好運/, /帶來幸運/, /轉運/, /開運/],
};
const ALLRX = Object.values(BANNED).flat();
export const hit = (s) => ALLRX.filter((r) => r.test(s)).map((r) => r.source);
