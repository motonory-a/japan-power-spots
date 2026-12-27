// 画面の設定。ここだけ変えれば切りかわる。
export default {
  // 地図の候補(OpenStreetMap。data/food-nearby/ が要る)を、別の折りたたみで出すか。
  // 営業を確かめていない店なので、代表が決めるまで false のままにする。
  mapCandidates: false,
  // 受け入れる地図の候補の版。data/food-nearby/ を入れ替えたら、ファイルの中の値と配布した版(コミット)に合わせて直す。
  // 合わない控えは使わない(除いた店を古い控えから戻さないため)。
  mapEdition: {screened: 2, osm_date: '2026-12-24', checked: '2026-12-26', release: 'f54bc03'},
  // 年末年始(日本の日付)。期間の前から案内を出し、期間中は通常の時刻を出さない。until の翌日に元へ戻る。
  holiday: {from: '2026-12-29', until: '2027-01-07'},
  // お店さがしを開いた時に出す県。店の無い県を書くと、店のある最初の県になる。
  firstPrefecture: '三重県'
};
