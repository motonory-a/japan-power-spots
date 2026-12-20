// 神社とお寺の作法(Etiquette)の手順カード(2026-12-20)
// 内容は下の sources で確かめたものだけ。カードごとに使った出典を sources に書く(README にも同じ一覧)。
// 宗教の強制ではなく文化の案内。神社・お寺によって作法が違うことも書く。
// 絵・写真は使わない(画像は dot が作る決まり)。言語は labels.js と同じ5つ。
const checked = "2026-12-20";
const sources = {
  jhSanpai: {
    publisher: "神社本庁 (Association of Shinto Shrines)",
    title: "参拝方法",
    url: "https://www.jinjahoncho.or.jp/omairi/sanpai/",
    checked,
  },
  jhSando: {
    publisher: "神社本庁 (Association of Shinto Shrines)",
    title: "参道について",
    url: "https://www.jinjahoncho.or.jp/omairi/sandou/",
    checked,
  },
  jhEntering: {
    publisher: "Jinja Honcho (Association of Shinto Shrines)",
    title: "Entering a Jinja",
    url: "https://jinjahoncho.or.jp/en/shrines/index2.html",
    checked,
  },
  jhGoshuin: {
    publisher: "神社本庁 (Association of Shinto Shrines)",
    title: "御朱印について",
    url: "https://www.jinjahoncho.or.jp/omairi/goshuin/",
    checked,
  },
  jnto: {
    publisher: "Japan National Tourism Organization (JNTO)",
    title: "Shrine & Temple Visits: Best Practices",
    url: "https://www.japan.travel/en/us/blog/shrine-temple-visits-best-practices/",
    checked,
  },
  mlitIzumo: {
    publisher:
      "観光庁 地域観光資源の多言語解説文データベース (Japan Tourism Agency)",
    title: "出雲大社の宗教行事",
    url: "https://www.mlit.go.jp/tagengo-db/common/001558431.pdf",
    checked,
  },
  mlitGoshuin: {
    publisher:
      "観光庁 地域観光資源の多言語解説文データベース (Japan Tourism Agency)",
    title: "御朱印 / Temple Stamps (Goshuin)",
    url: "https://www.mlit.go.jp/tagengo-db/R2-01621.html",
    checked,
  },
};
// 最初に出す注意書き:文化の案内であること・場所によって作法が違うこと
const intro = {
  en: [
    "This is a cultural guide, not a religious requirement. You are welcome to simply watch quietly.",
    "Customs differ from shrine to shrine and temple to temple. When a place shows its own way, follow it.",
  ],
  ko: [
    "종교를 강요하는 것이 아니라 문화를 소개하는 안내예요. 조용히 지켜보기만 해도 괜찮아요.",
    "예법은 신사와 절마다 조금씩 달라요. 그곳만의 방식이 안내되어 있으면 그에 따라 주세요.",
  ],
  zh: [
    "這是文化介紹，不是宗教上的要求。只在一旁安靜觀看也沒關係。",
    "各神社、寺院的禮儀不盡相同。若現場有自己的參拜方式，請依照現場的說明。",
  ],
  fr: [
    "Ce guide présente une culture, il n’impose aucune pratique religieuse. Vous pouvez tout à fait observer en silence.",
    "Les usages varient d’un sanctuaire ou d’un temple à l’autre. Si un lieu indique sa propre manière de faire, suivez-la.",
  ],
  es: [
    "Es una guía cultural, no una obligación religiosa. También puedes limitarte a observar en silencio.",
    "Las costumbres cambian de un santuario o templo a otro. Si el lugar indica su propia forma, síguela.",
  ],
};
const cards = [
  {
    id: "torii",
    sources: ["jhEntering", "jhSando"],
    en: {
      title: "Torii gate",
      steps: [
        "The torii marks the entrance to the shrine’s sacred grounds.",
        "Many people pause and bow lightly before walking through.",
        "The center of the path is said to be the way of the deity, so many walk to one side. There is no strict rule; just don’t get in others’ way.",
      ],
    },
    ko: {
      title: "도리이(신사 입구의 문)",
      steps: [
        "도리이는 신성한 경내가 시작되는 곳을 나타내요.",
        "많은 사람이 지나가기 전에 잠시 멈춰 가볍게 고개를 숙여요.",
        "참배길 한가운데는 신이 지나는 길이라고 해서 가장자리로 걷는 사람이 많아요. 엄격한 규칙은 아니니 다른 사람에게 방해가 되지 않게만 해 주세요.",
      ],
    },
    zh: {
      title: "鳥居",
      steps: [
        "鳥居標示著神社神聖境內的入口。",
        "許多人會在穿過前停下腳步，輕輕行禮。",
        "參道正中央被視為神明行走的路，所以很多人會靠邊走。這不是嚴格的規定，只要別妨礙其他人即可。",
      ],
    },
    fr: {
      title: "Le torii",
      steps: [
        "Le torii marque l’entrée de l’enceinte sacrée du sanctuaire.",
        "Beaucoup de visiteurs s’arrêtent et s’inclinent légèrement avant de passer.",
        "Le centre de l’allée est considéré comme le chemin de la divinité : on marche souvent sur le côté. Ce n’est pas une règle stricte, l’essentiel est de ne gêner personne.",
      ],
    },
    es: {
      title: "El torii",
      steps: [
        "El torii marca la entrada al recinto sagrado del santuario.",
        "Mucha gente se detiene y hace una leve reverencia antes de cruzarlo.",
        "Se dice que el centro del camino es para la deidad, así que muchos caminan por un lado. No es una regla estricta; basta con no estorbar a los demás.",
      ],
    },
  },
  {
    id: "temizu",
    sources: ["jhSanpai", "jhEntering"],
    en: {
      title: "Water basin (temizu)",
      steps: [
        "Hold the ladle in your right hand and rinse your left hand.",
        "Switch hands and rinse your right hand.",
        "Take the ladle in your right hand again, pour water into your left palm and rinse your mouth. Don’t touch the ladle with your lips.",
        "Rinse your left hand once more and put the ladle back.",
      ],
    },
    ko: {
      title: "손 씻기(데미즈)",
      steps: [
        "오른손으로 국자를 들고 왼손을 씻어요.",
        "국자를 왼손으로 바꿔 들고 오른손을 씻어요.",
        "다시 오른손으로 국자를 들고 왼손에 물을 받아 입을 헹궈요. 국자에 직접 입을 대지 마세요.",
        "왼손을 한 번 더 씻고 국자를 제자리에 둬요.",
      ],
    },
    zh: {
      title: "手水舍（淨手）",
      steps: [
        "右手拿起水杓，清洗左手。",
        "換左手拿水杓，清洗右手。",
        "再用右手拿水杓，把水倒在左手掌心漱口。嘴巴不要直接碰到水杓。",
        "最後再洗一次左手，把水杓放回原處。",
      ],
    },
    fr: {
      title: "Le bassin d’ablutions (temizu)",
      steps: [
        "Prenez la louche dans la main droite et rincez la main gauche.",
        "Changez de main et rincez la main droite.",
        "Reprenez la louche dans la main droite, versez de l’eau dans la paume gauche et rincez-vous la bouche. Ne touchez pas la louche avec les lèvres.",
        "Rincez encore la main gauche, puis reposez la louche.",
      ],
    },
    es: {
      title: "La pila de agua (temizu)",
      steps: [
        "Toma el cazo con la mano derecha y enjuágate la mano izquierda.",
        "Cambia de mano y enjuágate la derecha.",
        "Vuelve a tomar el cazo con la derecha, echa agua en la palma izquierda y enjuágate la boca. No toques el cazo con los labios.",
        "Enjuágate otra vez la mano izquierda y deja el cazo en su sitio.",
      ],
    },
  },
  {
    id: "offering",
    sources: ["jhEntering", "jnto"],
    en: {
      title: "Offering (osaisen)",
      steps: [
        "Making an offering is optional.",
        "If you like, put a coin gently into the offering box in front of the hall.",
        "If there is a bell with a rope, you may shake it to ring the bell.",
      ],
    },
    ko: {
      title: "새전(오사이센)",
      steps: [
        "새전은 내지 않아도 괜찮아요.",
        "원한다면 건물 앞 새전함에 동전을 살며시 넣어요.",
        "줄이 달린 방울이 있으면 줄을 흔들어 울려도 돼요.",
      ],
    },
    zh: {
      title: "香油錢（賽錢）",
      steps: [
        "投香油錢是自由的，不投也沒關係。",
        "想投的話，把硬幣輕輕放進殿前的賽錢箱。",
        "如果有掛著繩子的鈴鐺，可以搖動繩子讓它響。",
      ],
    },
    fr: {
      title: "L’offrande (osaisen)",
      steps: [
        "Faire une offrande n’est pas obligatoire.",
        "Si vous le souhaitez, déposez doucement une pièce dans le tronc devant le bâtiment.",
        "S’il y a une cloche avec une corde, vous pouvez la secouer pour la faire tinter.",
      ],
    },
    es: {
      title: "La ofrenda (osaisen)",
      steps: [
        "Hacer una ofrenda es opcional.",
        "Si quieres, deja una moneda con suavidad en la caja de ofrendas frente al edificio.",
        "Si hay una campana con cuerda, puedes agitarla para hacerla sonar.",
      ],
    },
  },
  {
    id: "prayer",
    sources: ["jhSanpai", "jhEntering", "mlitIzumo"],
    en: {
      title: "Bow twice, clap twice, bow once",
      steps: [
        "Stand up straight and bow deeply twice.",
        "Put your hands together at chest height and clap twice.",
        "Pray quietly if you wish, then bow deeply once more.",
        "Some shrines have their own way. Izumo Taisha, for example, uses two bows, four claps and one bow.",
      ],
    },
    ko: {
      title: "두 번 절, 두 번 박수, 한 번 절",
      steps: [
        "바른 자세로 서서 깊이 두 번 절해요.",
        "가슴 높이에서 두 손을 모으고 박수를 두 번 쳐요.",
        "원하면 조용히 기도한 뒤, 마지막으로 깊이 한 번 절해요.",
        "신사에 따라 방식이 다르기도 해요. 예를 들어 이즈모타이샤는 두 번 절, 네 번 박수, 한 번 절이에요.",
      ],
    },
    zh: {
      title: "二拜、二拍手、一拜",
      steps: [
        "站直身體，深深鞠躬兩次。",
        "在胸前雙手合十，拍手兩次。",
        "可以安靜祈願，最後再深深鞠躬一次。",
        "有些神社有自己的方式，例如出雲大社是二拜、四拍手、一拜。",
      ],
    },
    fr: {
      title: "Deux saluts, deux claquements, un salut",
      steps: [
        "Tenez-vous droit et inclinez-vous profondément deux fois.",
        "Joignez les mains à hauteur de poitrine et frappez deux fois dans vos mains.",
        "Priez en silence si vous le souhaitez, puis inclinez-vous profondément une dernière fois.",
        "Certains sanctuaires ont leur propre manière : à Izumo Taisha, par exemple, on fait deux saluts, quatre claquements et un salut.",
      ],
    },
    es: {
      title: "Dos reverencias, dos palmadas, una reverencia",
      steps: [
        "Ponte recto y haz dos reverencias profundas.",
        "Junta las manos a la altura del pecho y da dos palmadas.",
        "Reza en silencio si quieres y termina con una reverencia profunda.",
        "Algunos santuarios tienen su propia forma. En Izumo Taisha, por ejemplo, se hacen dos reverencias, cuatro palmadas y una reverencia.",
      ],
    },
  },
  {
    id: "temple",
    sources: ["jnto"],
    en: {
      title: "At a Buddhist temple",
      steps: [
        "Shrines are Shinto and usually have a torii. Temples are Buddhist and usually have a large gate (sanmon).",
        "Don’t clap at a temple. Put your palms together and pray in silence.",
        "If there is incense, you may light a stick and waft a little smoke toward yourself.",
        "You may need to take off your shoes to enter some halls.",
      ],
    },
    ko: {
      title: "절에서는",
      steps: [
        "신사는 신토, 절은 불교예요. 신사에는 보통 도리이가, 절에는 큰 산문이 있어요.",
        "절에서는 박수를 치지 않아요. 두 손을 모으고 조용히 기도해요.",
        "향이 있으면 하나 피우고 연기를 몸 쪽으로 살짝 끌어와도 돼요.",
        "건물 안에 들어갈 때 신발을 벗어야 하는 곳도 있어요.",
      ],
    },
    zh: {
      title: "在佛教寺院",
      steps: [
        "神社屬於神道，通常有鳥居；寺院屬於佛教，通常有大型的山門。",
        "在寺院不拍手，雙手合十，安靜祈願。",
        "若有線香，可以點一支，把煙輕輕往自己身上搧。",
        "有些殿堂需要脫鞋才能進入。",
      ],
    },
    fr: {
      title: "Dans un temple bouddhiste",
      steps: [
        "Les sanctuaires sont shinto et ont souvent un torii ; les temples sont bouddhistes et ont souvent une grande porte (sanmon).",
        "On ne frappe pas dans ses mains au temple : joignez les paumes et priez en silence.",
        "S’il y a de l’encens, vous pouvez allumer un bâton et ramener un peu de fumée vers vous.",
        "Dans certains bâtiments, il faut retirer ses chaussures.",
      ],
    },
    es: {
      title: "En un templo budista",
      steps: [
        "Los santuarios son sintoístas y suelen tener un torii; los templos son budistas y suelen tener una gran puerta (sanmon).",
        "En los templos no se dan palmadas. Junta las palmas y reza en silencio.",
        "Si hay incienso, puedes encender una varilla y atraer un poco de humo hacia ti.",
        "En algunos edificios hay que quitarse los zapatos para entrar.",
      ],
    },
  },
  {
    id: "photos",
    sources: ["jnto"],
    en: {
      title: "Photos and quiet",
      steps: [
        "Follow the signs. Photos are not allowed in some halls and areas.",
        "Keep your voice down and give space to people who are praying.",
        "Rules differ from place to place, so check the signs at each site.",
      ],
    },
    ko: {
      title: "사진과 조용한 참배",
      steps: [
        "안내판을 따라 주세요. 촬영이 금지된 건물이나 구역도 있어요.",
        "목소리를 낮추고, 기도하는 사람에게 방해가 되지 않게 해 주세요.",
        "규칙은 장소마다 다르니 곳곳의 안내판을 확인해 주세요.",
      ],
    },
    zh: {
      title: "拍照與保持安靜",
      steps: [
        "請遵守告示，有些殿堂或區域禁止拍照。",
        "放低音量，別妨礙正在祈願的人。",
        "各地規定不同，請留意每個地方的告示。",
      ],
    },
    fr: {
      title: "Photos et calme",
      steps: [
        "Respectez les panneaux : certains bâtiments et espaces interdisent les photos.",
        "Parlez à voix basse et laissez de la place aux personnes qui prient.",
        "Les règles changent d’un lieu à l’autre : regardez les panneaux sur place.",
      ],
    },
    es: {
      title: "Fotos y silencio",
      steps: [
        "Sigue los carteles: en algunos edificios y zonas no se permiten fotos.",
        "Habla en voz baja y deja espacio a quienes están rezando.",
        "Las normas cambian de un lugar a otro, así que mira los carteles de cada sitio.",
      ],
    },
  },
  {
    id: "goshuin",
    sources: ["jhGoshuin", "mlitGoshuin"],
    en: {
      title: "Goshuin seals",
      steps: [
        "A goshuin is a hand-written seal with red stamps, given as a record of your visit.",
        "Because it marks a visit, pray first, then ask at the counter.",
        "Collect them in a goshuin book (goshuincho). Most places ask for a small, set offering.",
        "Not every place offers goshuin, and counter hours vary. Check the official site.",
      ],
    },
    ko: {
      title: "고슈인(참배 인장)",
      steps: [
        "고슈인은 참배의 증표로 받는, 붉은 도장과 붓글씨로 된 인장이에요.",
        "참배의 증표이니 먼저 참배하고 나서 창구에 부탁해요.",
        "고슈인첩(전용 수첩)에 모아요. 대부분 정해진 소액을 내요.",
        "고슈인을 주지 않는 곳도 있고 창구 시간도 달라요. 공식 사이트를 확인해 주세요.",
      ],
    },
    zh: {
      title: "御朱印",
      steps: [
        "御朱印是作為參拜證明的手寫印記，蓋有紅色印章。",
        "既然是參拜的證明，請先參拜，再到窗口請領。",
        "用御朱印帳收集。多數地方會收取固定的小額費用。",
        "並非每個地方都有御朱印，窗口時間也不同，請先查看官方網站。",
      ],
    },
    fr: {
      title: "Les sceaux goshuin",
      steps: [
        "Le goshuin est un sceau calligraphié à la main, avec des tampons rouges, remis en souvenir de votre visite.",
        "Comme il atteste une visite, priez d’abord, puis demandez-le au comptoir.",
        "On les rassemble dans un carnet (goshuincho). La plupart des lieux demandent une petite offrande d’un montant fixe.",
        "Tous les lieux n’en proposent pas et les horaires du comptoir varient : vérifiez le site officiel.",
      ],
    },
    es: {
      title: "Los sellos goshuin",
      steps: [
        "El goshuin es un sello escrito a mano, con estampas rojas, que se recibe como recuerdo de la visita.",
        "Como certifica la visita, primero reza y después pídelo en el mostrador.",
        "Se coleccionan en un cuaderno (goshuincho). En la mayoría de los sitios se pide una pequeña ofrenda de importe fijo.",
        "No todos los lugares los ofrecen y el horario del mostrador cambia. Consulta la web oficial.",
      ],
    },
  },
];
module.exports = { sources, intro, cards };
