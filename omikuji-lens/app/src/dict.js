// アプリの中の辞書(7言語・電波なしで動く)。文は当社が書いたもの。
// 吉凶の並びは「一般的な並び」。神社によって違うことがあると画面に必ず添える。
// 説明は「この項目は何について書かれているか」だけ。当社の予想や判定は書かない。

// 一般的な並び(上から順に)
export const FORTUNES = [
  { key: "daikichi", kanji: "大吉", romaji: "daikichi", name: { en: "Great blessing", ko: "대길 (큰 길함)", "zh-Hant": "大吉(非常好)", "zh-Hans": "大吉(非常好)", fr: "Grande bénédiction", es: "Gran bendición", ja: "大吉(だいきち)" } },
  { key: "kichi", kanji: "吉", romaji: "kichi", name: { en: "Blessing", ko: "길 (길함)", "zh-Hant": "吉(好)", "zh-Hans": "吉(好)", fr: "Bénédiction", es: "Bendición", ja: "吉(きち)" } },
  { key: "chukichi", kanji: "中吉", romaji: "chūkichi", name: { en: "Middle blessing", ko: "중길 (중간 길함)", "zh-Hant": "中吉(中等的好)", "zh-Hans": "中吉(中等的好)", fr: "Bénédiction moyenne", es: "Bendición media", ja: "中吉(ちゅうきち)" } },
  { key: "shokichi", kanji: "小吉", romaji: "shōkichi", name: { en: "Small blessing", ko: "소길 (작은 길함)", "zh-Hant": "小吉(小小的好)", "zh-Hans": "小吉(小小的好)", fr: "Petite bénédiction", es: "Pequeña bendición", ja: "小吉(しょうきち)" } },
  { key: "hankichi", kanji: "半吉", romaji: "hankichi", name: { en: "Half blessing", ko: "반길 (절반 길함)", "zh-Hant": "半吉(一半的好)", "zh-Hans": "半吉(一半的好)", fr: "Demi-bénédiction", es: "Media bendición", ja: "半吉(はんきち)" } },
  { key: "suekichi", kanji: "末吉", romaji: "suekichi", name: { en: "Future blessing (the good comes later)", ko: "말길 (나중에 오는 길함)", "zh-Hant": "末吉(好在後頭)", "zh-Hans": "末吉(好在后头)", fr: "Bénédiction à venir (le bon vient plus tard)", es: "Bendición futura (lo bueno llega después)", ja: "末吉(すえきち)" } },
  { key: "suekokichi", kanji: "末小吉", romaji: "suekokichi", name: { en: "Future small blessing", ko: "말소길 (나중에 오는 작은 길함)", "zh-Hant": "末小吉(後頭有小小的好)", "zh-Hans": "末小吉(后头有小小的好)", fr: "Petite bénédiction à venir", es: "Pequeña bendición futura", ja: "末小吉(すえしょうきち)" } },
  { key: "hei", kanji: "平", romaji: "hei", name: { en: "Even (neither good nor bad)", ko: "평 (보통)", "zh-Hant": "平(平穩)", "zh-Hans": "平(平稳)", fr: "Neutre (ni bon ni mauvais)", es: "Neutral (ni bueno ni malo)", ja: "平(へい)" } },
  { key: "kyo", kanji: "凶", romaji: "kyō", name: { en: "Misfortune", ko: "흉 (흉함)", "zh-Hant": "凶(不好)", "zh-Hans": "凶(不好)", fr: "Malchance", es: "Mala suerte", ja: "凶(きょう)" } },
  { key: "shokyo", kanji: "小凶", romaji: "shōkyō", name: { en: "Small misfortune", ko: "소흉 (작은 흉함)", "zh-Hant": "小凶(稍微不好)", "zh-Hans": "小凶(稍微不好)", fr: "Petite malchance", es: "Pequeña mala suerte", ja: "小凶(しょうきょう)" } },
  { key: "hankyo", kanji: "半凶", romaji: "hankyō", name: { en: "Half misfortune", ko: "반흉 (절반 흉함)", "zh-Hant": "半凶(一半不好)", "zh-Hans": "半凶(一半不好)", fr: "Demi-malchance", es: "Media mala suerte", ja: "半凶(はんきょう)" } },
  { key: "suekyo", kanji: "末凶", romaji: "suekyō", name: { en: "Future misfortune", ko: "말흉 (나중의 흉함)", "zh-Hant": "末凶(後頭不好)", "zh-Hans": "末凶(后头不好)", fr: "Malchance à venir", es: "Mala suerte futura", ja: "末凶(すえきょう)" } },
  { key: "daikyo", kanji: "大凶", romaji: "daikyō", name: { en: "Great misfortune", ko: "대흉 (큰 흉함)", "zh-Hant": "大凶(非常不好)", "zh-Hans": "大凶(非常不好)", fr: "Grande malchance", es: "Gran mala suerte", ja: "大凶(だいきょう)" } },
];

// おみくじの項目(見出し)。about は「この項目に何が書かれているか」の説明
export const SECTIONS = [
  { key: "wish", kanji: "願望", romaji: "negaigoto", name: { en: "Wishes", ko: "소원", "zh-Hant": "願望", "zh-Hans": "愿望", fr: "Souhaits", es: "Deseos", ja: "願望(ねがいごと)" },
    about: { en: "What the paper says about your wishes and hopes.", ko: "소원과 바람에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於願望與心願的內容。", "zh-Hans": "签纸上关于愿望与心愿的内容。", fr: "Ce que le papier dit de vos souhaits et espoirs.", es: "Lo que dice el papel sobre tus deseos y esperanzas.", ja: "願いごとについて、紙に書かれていることです。" } },
  { key: "awaited", kanji: "待人", romaji: "machibito", name: { en: "The person you are waiting for", ko: "기다리는 사람", "zh-Hant": "等待的人", "zh-Hans": "等待的人", fr: "La personne attendue", es: "La persona que esperas", ja: "待人(まちびと)" },
    about: { en: "What the paper says about someone you are waiting for, such as a partner or a helper.", ko: "연인이나 도움을 줄 사람 등, 기다리는 사람에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於你在等待的人(例如伴侶或貴人)的內容。", "zh-Hans": "签纸上关于你在等待的人(例如伴侣或贵人)的内容。", fr: "Ce que le papier dit d'une personne attendue, comme un partenaire ou un soutien.", es: "Lo que dice el papel sobre alguien que esperas, como una pareja o una ayuda.", ja: "待っている人(恋人や助けてくれる人など)について、紙に書かれていることです。" } },
  { key: "lost", kanji: "失物", romaji: "usemono", name: { en: "Lost items", ko: "잃어버린 물건", "zh-Hant": "失物", "zh-Hans": "失物", fr: "Objets perdus", es: "Objetos perdidos", ja: "失物(うせもの)" },
    about: { en: "What the paper says about things you have lost.", ko: "잃어버린 물건에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於遺失物品的內容。", "zh-Hans": "签纸上关于遗失物品的内容。", fr: "Ce que le papier dit des objets perdus.", es: "Lo que dice el papel sobre las cosas perdidas.", ja: "なくした物について、紙に書かれていることです。" } },
  { key: "travel", kanji: "旅行", romaji: "ryokō / tabidachi", name: { en: "Travel", ko: "여행", "zh-Hant": "旅行", "zh-Hans": "旅行", fr: "Voyage", es: "Viajes", ja: "旅行・旅立(りょこう・たびだち)" },
    about: { en: "What the paper says about trips and journeys.", ko: "여행과 길 떠남에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於旅行與出行的內容。", "zh-Hans": "签纸上关于旅行与出行的内容。", fr: "Ce que le papier dit des voyages et déplacements.", es: "Lo que dice el papel sobre viajes y desplazamientos.", ja: "旅や出かけることについて、紙に書かれていることです。" } },
  { key: "business", kanji: "商売", romaji: "shōbai", name: { en: "Business", ko: "장사", "zh-Hant": "生意", "zh-Hans": "生意", fr: "Commerce", es: "Negocios", ja: "商売(しょうばい)" },
    about: { en: "What the paper says about business and trade.", ko: "장사와 거래에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於生意與買賣的內容。", "zh-Hans": "签纸上关于生意与买卖的内容。", fr: "Ce que le papier dit du commerce et des affaires.", es: "Lo que dice el papel sobre negocios y comercio.", ja: "商いや取り引きについて、紙に書かれていることです。" } },
  { key: "study", kanji: "学問", romaji: "gakumon", name: { en: "Study", ko: "학업", "zh-Hant": "學業", "zh-Hans": "学业", fr: "Études", es: "Estudios", ja: "学問(がくもん)" },
    about: { en: "What the paper says about studies and exams.", ko: "공부와 시험에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於學業與考試的內容。", "zh-Hans": "签纸上关于学业与考试的内容。", fr: "Ce que le papier dit des études et des examens.", es: "Lo que dice el papel sobre estudios y exámenes.", ja: "勉強や試験について、紙に書かれていることです。" } },
  { key: "market", kanji: "相場", romaji: "sōba", name: { en: "Market prices", ko: "시세", "zh-Hant": "行情", "zh-Hans": "行情", fr: "Cours du marché", es: "Precios del mercado", ja: "相場(そうば)" },
    about: { en: "What the paper says about prices and dealings. It is a traditional heading, not advice on investing.", ko: "시세와 거래에 대해 종이에 쓰인 내용입니다. 전통적인 항목이며 투자 조언이 아닙니다.", "zh-Hant": "籤紙上關於行情與交易的內容。這是傳統的項目，不是投資建議。", "zh-Hans": "签纸上关于行情与交易的内容。这是传统的项目，不是投资建议。", fr: "Ce que le papier dit des prix et des transactions. C'est une rubrique traditionnelle, pas un conseil d'investissement.", es: "Lo que dice el papel sobre precios y tratos. Es un apartado tradicional, no un consejo de inversión.", ja: "物の値段や取り引きについて、紙に書かれていることです。昔からある項目で、投資の助言ではありません。" } },
  { key: "dispute", kanji: "争事", romaji: "arasoigoto", name: { en: "Disputes", ko: "다툼", "zh-Hant": "爭執", "zh-Hans": "争执", fr: "Conflits", es: "Disputas", ja: "争事(あらそいごと)" },
    about: { en: "What the paper says about quarrels and disputes.", ko: "다툼과 분쟁에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於爭吵與糾紛的內容。", "zh-Hans": "签纸上关于争吵与纠纷的内容。", fr: "Ce que le papier dit des disputes et des conflits.", es: "Lo que dice el papel sobre peleas y disputas.", ja: "争いごとについて、紙に書かれていることです。" } },
  { key: "love", kanji: "恋愛", romaji: "ren'ai", name: { en: "Love", ko: "연애", "zh-Hant": "戀愛", "zh-Hans": "恋爱", fr: "Amour", es: "Amor", ja: "恋愛(れんあい)" },
    about: { en: "What the paper says about love and relationships.", ko: "연애와 관계에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於戀愛與感情的內容。", "zh-Hans": "签纸上关于恋爱与感情的内容。", fr: "Ce que le papier dit de l'amour et des relations.", es: "Lo que dice el papel sobre el amor y las relaciones.", ja: "恋愛について、紙に書かれていることです。" } },
  { key: "moving", kanji: "転居", romaji: "tenkyo / yautsuri", name: { en: "Moving house", ko: "이사", "zh-Hant": "搬家", "zh-Hans": "搬家", fr: "Déménagement", es: "Mudanza", ja: "転居・家移(てんきょ・やうつり)" },
    about: { en: "What the paper says about moving to a new home.", ko: "새 집으로 이사하는 것에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於搬到新家的內容。", "zh-Hans": "签纸上关于搬到新家的内容。", fr: "Ce que le papier dit d'un changement de logement.", es: "Lo que dice el papel sobre mudarse a una nueva casa.", ja: "引っ越しについて、紙に書かれていることです。" } },
  { key: "birth", kanji: "出産", romaji: "shussan", name: { en: "Childbirth", ko: "출산", "zh-Hant": "生產", "zh-Hans": "生产", fr: "Naissance", es: "Parto", ja: "出産(しゅっさん)" },
    about: { en: "What the paper says about childbirth. It is a traditional heading, not medical advice.", ko: "출산에 대해 종이에 쓰인 내용입니다. 전통적인 항목이며 의학적 조언이 아닙니다.", "zh-Hant": "籤紙上關於生產的內容。這是傳統的項目，不是醫療建議。", "zh-Hans": "签纸上关于生产的内容。这是传统的项目，不是医疗建议。", fr: "Ce que le papier dit de la naissance. C'est une rubrique traditionnelle, pas un avis médical.", es: "Lo que dice el papel sobre el parto. Es un apartado tradicional, no un consejo médico.", ja: "お産について、紙に書かれていることです。昔からある項目で、医療の助言ではありません。" } },
  { key: "illness", kanji: "病気", romaji: "byōki", name: { en: "Illness", ko: "병", "zh-Hant": "疾病", "zh-Hans": "疾病", fr: "Maladie", es: "Enfermedad", ja: "病気(びょうき)" },
    about: { en: "What the paper says about illness. It is a traditional heading, not medical advice. Please see a doctor about your health.", ko: "병에 대해 종이에 쓰인 내용입니다. 전통적인 항목이며 의학적 조언이 아닙니다. 건강에 관해서는 의사와 상담해 주세요.", "zh-Hant": "籤紙上關於疾病的內容。這是傳統的項目，不是醫療建議。健康問題請諮詢醫師。", "zh-Hans": "签纸上关于疾病的内容。这是传统的项目，不是医疗建议。健康问题请咨询医生。", fr: "Ce que le papier dit de la maladie. C'est une rubrique traditionnelle, pas un avis médical. Pour votre santé, consultez un médecin.", es: "Lo que dice el papel sobre la enfermedad. Es un apartado tradicional, no un consejo médico. Para tu salud, consulta a un médico.", ja: "病気について、紙に書かれていることです。昔からある項目で、医療の助言ではありません。体のことはお医者さんに相談してください。" } },
  { key: "marriage", kanji: "縁談", romaji: "endan", name: { en: "Marriage talks", ko: "혼담", "zh-Hant": "婚事", "zh-Hans": "婚事", fr: "Projets de mariage", es: "Propuestas de matrimonio", ja: "縁談(えんだん)" },
    about: { en: "What the paper says about marriage proposals and matchmaking.", ko: "혼담과 중매에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於婚事與說媒的內容。", "zh-Hans": "签纸上关于婚事与说媒的内容。", fr: "Ce que le papier dit des demandes et projets de mariage.", es: "Lo que dice el papel sobre propuestas de matrimonio.", ja: "結婚の話について、紙に書かれていることです。" } },
  { key: "direction", kanji: "方角", romaji: "hōgaku", name: { en: "Directions", ko: "방위", "zh-Hant": "方位", "zh-Hans": "方位", fr: "Directions", es: "Direcciones", ja: "方角(ほうがく)" },
    about: { en: "What the paper says about directions (north, south, east, west).", ko: "방위(동서남북)에 대해 종이에 쓰인 내용입니다.", "zh-Hant": "籤紙上關於方位(東西南北)的內容。", "zh-Hans": "签纸上关于方位(东西南北)的内容。", fr: "Ce que le papier dit des directions (nord, sud, est, ouest).", es: "Lo que dice el papel sobre las direcciones (norte, sur, este, oeste).", ja: "方角(東西南北)について、紙に書かれていることです。" } },
];
export const OTHER_SECTION = { key: "other", kanji: "", romaji: "", name: { en: "Other", ko: "기타", "zh-Hant": "其他", "zh-Hans": "其他", fr: "Autre", es: "Otros", ja: "そのほか" },
  about: { en: "Another part of the paper.", ko: "종이의 다른 부분입니다.", "zh-Hant": "籤紙的其他部分。", "zh-Hans": "签纸的其他部分。", fr: "Une autre partie du papier.", es: "Otra parte del papel.", ja: "紙のほかの部分です。" } };

// おみくじによく出る言葉(電波なしでも引ける)
export const PHRASES = [
  { jp: "叶う", romaji: "kanau", mean: { en: "can be fulfilled", ko: "이루어진다", "zh-Hant": "能實現", "zh-Hans": "能实现", fr: "peut se réaliser", es: "puede cumplirse", ja: "かなう" } },
  { jp: "叶わず", romaji: "kanawazu", mean: { en: "not fulfilled", ko: "이루어지지 않는다", "zh-Hant": "不能實現", "zh-Hans": "不能实现", fr: "ne se réalise pas", es: "no se cumple", ja: "かなわない" } },
  { jp: "来る", romaji: "kitaru", mean: { en: "comes", ko: "온다", "zh-Hant": "會來", "zh-Hans": "会来", fr: "vient", es: "viene", ja: "来る" } },
  { jp: "来らず", romaji: "kitarazu", mean: { en: "does not come", ko: "오지 않는다", "zh-Hant": "不來", "zh-Hans": "不来", fr: "ne vient pas", es: "no viene", ja: "来ない" } },
  { jp: "出る", romaji: "deru", mean: { en: "turns up (is found)", ko: "나온다 (찾게 된다)", "zh-Hant": "會找到", "zh-Hans": "会找到", fr: "se retrouve", es: "aparece", ja: "見つかる" } },
  { jp: "出ず", romaji: "dezu", mean: { en: "does not turn up", ko: "나오지 않는다", "zh-Hant": "找不到", "zh-Hans": "找不到", fr: "ne se retrouve pas", es: "no aparece", ja: "見つからない" } },
  { jp: "良し", romaji: "yoshi", mean: { en: "good", ko: "좋다", "zh-Hant": "好", "zh-Hans": "好", fr: "bon", es: "bueno", ja: "よい" } },
  { jp: "悪し", romaji: "ashi", mean: { en: "bad", ko: "나쁘다", "zh-Hant": "不好", "zh-Hans": "不好", fr: "mauvais", es: "malo", ja: "わるい" } },
  { jp: "待て", romaji: "mate", mean: { en: "wait", ko: "기다려라", "zh-Hant": "等待", "zh-Hans": "等待", fr: "attendez", es: "espera", ja: "待ちなさい" } },
  { jp: "急ぐな", romaji: "isogu na", mean: { en: "do not hurry", ko: "서두르지 마라", "zh-Hant": "別著急", "zh-Hans": "别着急", fr: "ne vous pressez pas", es: "no te apresures", ja: "急がないように" } },
  { jp: "障りなし", romaji: "sawari nashi", mean: { en: "no obstacles", ko: "지장이 없다", "zh-Hant": "沒有阻礙", "zh-Hans": "没有阻碍", fr: "pas d'obstacle", es: "sin obstáculos", ja: "さしさわりがない" } },
  { jp: "控えよ", romaji: "hikae yo", mean: { en: "hold back", ko: "삼가라", "zh-Hant": "要節制", "zh-Hans": "要节制", fr: "retenez-vous", es: "contente", ja: "ひかえなさい" } },
];

export const fortuneByKey = (k) => FORTUNES.find((f) => f.key === k) || null;
export const sectionByKey = (k) => SECTIONS.find((s) => s.key === k) || OTHER_SECTION;
