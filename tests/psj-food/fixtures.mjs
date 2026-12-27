// Synthetic places only. Never deploy these as a shop feed.
export const prefectures = [
  ['三重県','伊勢神宮','伊勢うどん',34.46,136.72],
  ['東京都','浅草寺','天丼',35.71,139.8],
  ['京都府','清水寺','八ツ橋',34.99,135.78],
  ['福岡県','太宰府天満宮','博多ラーメン',33.52,130.53],
  ['島根県','出雲大社','出雲そば',35.4,132.69]
];
export function sample(n = 0, override = {}) {
  const [pref,spot,dish,lat,lon] = prefectures[n];
  return {
    pref, spot, spot_id:'test-' + n, name:'試験の店' + n, name_kana:'シケンノミセ',
    name_romaji:'Shiken no mise', dish:[dish], kind:'meal', lat, lon,
    walk_min:5, time:['morning','lunch'], solo:true, kids:null, veg:false,
    wheelchair:true, english_menu:null, why:'試験専用', tip:null, hours:null, closed:null,
    url:'https://example.invalid/menu', source:['https://example.invalid/'],
    status:'ok', checked:'2026-12-26', price:null, chain:false, ...override
  };
}
