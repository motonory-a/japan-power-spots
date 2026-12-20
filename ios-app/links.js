const root = "https://motonory-a.github.io/japan-power-spots/";
const folder = (lang) => root + lang + "/";
// The five city editions share the English detail pages.
module.exports = {
  privacy: root + "app/privacy.html",
  cityURL: (lang, slug) => folder(lang) + "cities/" + slug,
  detailURL: (lang, spot, bite) =>
    new URL(
      require("./content.json").editions[lang].spotBase +
        spot.file +
        (bite ? "#bite" : ""),
      folder(lang),
    ).href,
  apple: (spot) => "https://maps.apple.com/?daddr=" + spot.coords.join(","),
  google: (spot) => "comgooglemaps://?daddr=" + spot.coords.join(","),
  // 巡る順番づくり:ひとつ前の地点からの道順(徒歩 / 電車・バス)。地図アプリは外部で開く
  appleLeg: (from, to, mode) =>
    "https://maps.apple.com/?saddr=" +
    from.join(",") +
    "&daddr=" +
    to.join(",") +
    "&dirflg=" +
    (mode === "walk" ? "w" : "r"),
  googleLeg: (from, to, mode) =>
    "comgooglemaps://?saddr=" +
    from.join(",") +
    "&daddr=" +
    to.join(",") +
    "&directionsmode=" +
    (mode === "walk" ? "walking" : "transit"),
};
