// 画面の設定。ここだけ変えれば切りかわる。
export default {
  // 地図の候補(OpenStreetMap。data/food-nearby/ が要る)を、別の折りたたみで出すか。
  // 営業を確かめていない店なので、代表が決めるまで false のままにする。
  mapCandidates: false,
  // お店さがしを開いた時に出す県。店の無い県を書くと、店のある最初の県になる。
  firstPrefecture: '三重県'
};
