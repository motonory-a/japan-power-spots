// 画面(近くで食べる・参拝グルメを探す)だけで使う言葉。並びは labels.mjs と同じ ja/en/zh/ko/fr/es。
import {languages, messages} from './labels.mjs';

const words = {
  site: ['パワスポ巡り','Power Spot Journey','能量景點之旅','파워스폿 여행','Power Spot Journey','Power Spot Journey'],
  savedShort: ['保存','Saved','收藏','저장','Favoris','Guardados'],
  nearSub: ['お参りの前後に寄れるお店','Places to stop before or after your visit','參拜前後可順道前往的店','참배 전후에 들르기 좋은 가게','Où s’arrêter avant ou après la visite','Para antes o después de la visita'],
  famous: ['門前の名物','Local specialties','門前名產','참배길 명물','Spécialités locales','Especialidades locales'],
  others: ['ほかのお店','More places','其他店家','다른 가게','Autres adresses','Más locales'],
  chains: ['休める店・支店のある店','Rest stops and shops with branches','可休息的店・有分店的店','쉬어 가는 곳·지점이 있는 가게','Pauses et enseignes à plusieurs adresses','Descanso y locales con sucursales'],
  far: ['足をのばして','Worth a detour','順道走遠一點','조금 더 멀리','Un peu plus loin','Un poco más lejos'],
  farNote: ['歩いては行けない所、離れた所にあります','Too far to walk, or some way off','距離較遠，不適合步行前往','걸어가기 어렵거나 떨어진 곳입니다','Trop loin à pied ou à l’écart','No se puede ir a pie o queda apartado'],
  farRow: ['車・電車・バスなどで','By car, train or bus','搭車或開車','차·전철·버스 등으로','En voiture, train ou bus','En coche, tren o autobús'],
  limited: ['利用に条件のあるお店','Places with conditions','有使用條件的店','이용 조건이 있는 가게','Adresses sous conditions','Locales con condiciones'],
  group: ['団体の予約だけ','Group bookings only','僅限團體預約','단체 예약만 가능','Groupes sur réservation uniquement','Solo grupos con reserva'],
  groupMin: ['{n}人以上・要予約','Groups of {n} or more, by reservation','{n}人以上・需預約','{n}명 이상·예약 필요','Groupes de {n} personnes ou plus, sur réservation','Grupos de {n} o más, con reserva'],
  guest: ['宿泊者だけ','Overnight guests only','僅限住宿客人','숙박객만 이용 가능','Clients de l’hôtel uniquement','Solo huéspedes'],
  reserve: ['予約が必要','Reservation needed','需預約','예약 필요','Réservation nécessaire','Reserva necesaria'],
  walkN: ['徒歩{n}分','{n} min walk','步行{n}分鐘','도보 {n}분','{n} min à pied','{n} min a pie'],
  place: ['場所は公式の案内で','See official site for location','位置請見官方資訊','위치는 공식 안내 참조','Lieu : voir le site officiel','Ubicación: ver web oficial'],
  open: ['お店を見る','View place','查看店家','가게 보기','Voir l’adresse','Ver local'],
  detail: ['詳細','Details','詳情','자세히','Détails','Detalles'],
  filter: ['条件','Filters','條件','조건','Filtres','Filtros'],
  filterNote: ['確かめられた店だけが出ます。分からない店は出ません。','Only confirmed places are shown. Unknown ones are left out.','只顯示已確認的店，未確認的不會顯示。','확인된 가게만 나옵니다. 확인되지 않은 가게는 제외됩니다.','Seules les adresses confirmées s’affichent.','Solo aparecen los locales confirmados.'],
  clearFilter: ['条件を外す','Clear filters','清除條件','조건 해제','Effacer les filtres','Quitar filtros'],
  count: ['{n}店','{n} places','{n}家','{n}곳','{n} adresses','{n} locales'],
  one: ['1店','1 place','1家','1곳','1 adresse','1 local'],
  bySpot: ['県・聖地から','By site','依縣・聖地','지역·성지로','Par lieu','Por lugar'],
  byDish: ['料理から','By dish','依料理','음식으로','Par plat','Por plato'],
  way: ['探し方','How to search','搜尋方式','찾는 방법','Mode de recherche','Modo de búsqueda'],
  hint: ['聖地名・料理名・店名で検索','Search site, dish or shop','搜尋聖地、料理或店名','성지·음식·가게 이름 검색','Lieu, plat ou adresse','Lugar, plato o local'],
  go: ['検索','Search','搜尋','검색','Rechercher','Buscar'],
  stop: ['検索をやめる','Clear search','取消搜尋','검색 취소','Effacer la recherche','Borrar búsqueda'],
  found: ['「{q}」の検索結果','Results for “{q}”','「{q}」的搜尋結果','‘{q}’ 검색 결과','Résultats pour « {q} »','Resultados de «{q}»'],
  japan: ['全国','All Japan','全國','전국','Tout le Japon','Todo Japón'],
  dishesOf: ['{p}の名物','Specialties: {p}','{p}的名產','{p} 명물','Spécialités : {p}','Especialidades: {p}'],
  shopsOf: ['{p}のお店','Places: {p}','{p}的店','{p} 가게','Adresses : {p}','Locales: {p}'],
  dishShops: ['{d}の店','Places for {d}','{d}的店','{d} 가게','Où manger : {d}','Dónde comer {d}'],
  allShops: ['{p}のお店をすべて見る','See all places: {p}','查看{p}所有店家','{p} 가게 모두 보기','Toutes les adresses : {p}','Ver todos: {p}'],
  pending: ['お店は確認中','Places being checked','店家確認中','가게 확인 중','Adresses en cours de vérification','Locales en revisión'],
  near: ['近い順','Nearest first','由近到遠','가까운 순','Plus proches','Más cercanos'],
  byName: ['名前の順','By name','依名稱','이름순','Par nom','Por nombre'],
  order: ['並べ方','Sort order','排序','정렬','Tri','Orden'],
  walkNote: ['徒歩の分は、出典のある店だけに出しています','Walking times appear only where a source confirms them','僅在有依據時顯示步行時間','도보 시간은 출처가 있는 가게만 표시합니다','Temps de marche indiqué seulement s’il est vérifié','El tiempo a pie solo aparece si está verificado'],
  timeless: ['時間帯は公式の案内で','Check opening times on the official site','時段請見官方資訊','시간대는 공식 안내 참조','Horaires : voir le site officiel','Horario: ver la web oficial'],
  hidden: ['ほかの時間帯に{n}店あります','{n} more at other times','其他時段還有{n}家','다른 시간대에 {n}곳 더 있습니다','{n} de plus à d’autres moments','{n} más en otros horarios'],
  showAll: ['すべての時間帯を見る','Show all times','查看所有時段','모든 시간대 보기','Tous les moments','Ver todos los horarios'],
  tip: ['知っておくと助かること','Good to know','小提醒','알아두면 좋은 점','Bon à savoir','Conviene saber'],
  change: ['営業時間や休みは変わることがあります。出かける前に、公式の案内で確かめてください。','Hours and closing days may change. Please check the official site before you go.','營業時間與公休日可能變動，出發前請確認官方資訊。','영업시간과 휴무일은 바뀔 수 있습니다. 가기 전에 공식 안내를 확인하세요.','Horaires et fermetures peuvent changer. Consultez le site officiel avant de partir.','Los horarios pueden cambiar. Consulta la web oficial antes de ir.'],
  officialGo: ['公式の案内を見る','Open official site','查看官方資訊','공식 안내 보기','Voir le site officiel','Ver la web oficial'],
  booking: ['公式の予約ページ','Official booking page','官方預約頁','공식 예약 페이지','Réservation officielle','Reserva oficial'],
  since: ['始まり','Since','創業','창업','Depuis','Desde'],
  pictures: ['料理の絵はイメージです','Dish pictures are illustrations','料理圖為示意圖','음식 그림은 이미지입니다','Les dessins des plats sont des illustrations','Los dibujos de los platos son ilustrativos'],
  noAds: ['広告による順位はありません','No paid rankings','沒有廣告排名','광고 순위는 없습니다','Aucun classement payant','Sin posiciones pagadas'],
  original: ['','Shop descriptions are in Japanese.','店家介紹為日文。','가게 소개는 일본어입니다.','Les descriptions sont en japonais.','Las descripciones están en japonés.'],
  mapNone: ['お店の位置はまだ確かめていないため、地図に点を置いていません。場所は公式の案内で確かめてください。','Shop positions are not confirmed yet, so they are not marked. See each official site.','店家位置尚未確認，因此未標示在地圖上，請見官方資訊。','가게 위치는 아직 확인되지 않아 지도에 표시하지 않았습니다. 공식 안내를 확인하세요.','Les positions ne sont pas encore vérifiées et ne figurent pas sur la carte. Voir les sites officiels.','Las ubicaciones aún no están verificadas y no se marcan. Consulta la web oficial.'],
  mapSpot: ['地図の印は聖地の位置です','Markers show the sacred sites','地圖標記為聖地位置','지도의 표시는 성지 위치입니다','Les repères indiquent les lieux sacrés','Las marcas indican los lugares sagrados'],
  spotPage: ['この聖地のページへ','About this site','前往聖地頁面','이 성지 페이지로','Page de ce lieu','Página de este lugar'],
  partial: ['一部の県を読み込めませんでした','Some prefectures could not be loaded','部分縣市無法載入','일부 지역을 불러오지 못했습니다','Certaines préfectures n’ont pas pu être chargées','No se cargaron algunas prefecturas'],
  guide: ['ご当地グルメ図鑑で見る','See the local food guide','查看在地美食圖鑑','지역 음식 도감 보기','Voir le guide culinaire','Ver la guía de comida local'],
  osmTitle: ['営業は未確認の、地図に載っている店','Shops on the map (not verified as open)','地圖上的店（未確認營業）','지도에 있는 가게(영업 미확인)','Lieux présents sur la carte (ouverture non vérifiée)','Locales del mapa (apertura sin verificar)'],
  osmNote: ['上の紹介とは別の、地図のデータです。閉店や移転があるかもしれません。','Map data, separate from the places above. Some may have closed or moved.','這是與上方介紹不同的地圖資料，可能已歇業或搬遷。','위 소개와는 별개의 지도 데이터입니다. 폐업·이전했을 수 있습니다.','Données cartographiques distinctes des adresses ci-dessus. Certains lieux ont pu fermer.','Datos del mapa, distintos de los locales de arriba. Algunos pueden haber cerrado.'],
  metres: ['直線{n}m','{n} m in a straight line','直線{n}公尺','직선 {n}m','{n} m à vol d’oiseau','{n} m en línea recta']
};

export function screenWords(language) {
  const code = String(language).toLowerCase().split('-')[0];
  const i = languages.includes(code) ? languages.indexOf(code) : 1;
  const t = {...messages(language), ...Object.fromEntries(Object.entries(words).map(([k,v]) => [k,v[i]]))};
  // {n} などの差しこみ。値は文字として入れるだけで、HTML にはしない。
  t.fill = (key, values) => t[key].replace(/\{(\w)\}/g, (_, k) => values[k]);
  t.shops = n => n === 1 ? t.one : t.fill('count',{n});
  t.code = languages[i];
  return t;
}
