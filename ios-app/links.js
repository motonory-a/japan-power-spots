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
};
