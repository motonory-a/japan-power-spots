# 近くのお店の4言語の訳(2026-11-29〜)。キーは nearby_src.py の ja(店名)。
# name: その言語での店名 / note: 一言紹介(英語の note_en と同じ内容。事実を足さない)
# 本番前にネイティブ(または別のAI)の確認を受けること。
TX = {
 'Vermillion - espresso bar & info.': dict(
  ko=('Vermillion – 에스프레소 바 & 인포', '붉은 도리이에서 이름을 딴 멜버른 스타일 에스프레소 바. 이나리산에서 100년 넘게 찻집을 이어 온 집안이 운영합니다.'),
  zh=('Vermillion 濃縮咖啡吧', '以朱紅鳥居命名的墨爾本風格濃縮咖啡吧,由在稻荷山經營茶屋超過百年的家族開設。'),
  fr=('Vermillion – espresso bar & info', "Un bar à espresso façon Melbourne, nommé d'après les torii vermillon, tenu par une famille dont la maison de thé est sur le mont Inari depuis plus d'un siècle."),
  es=('Vermillion – espresso bar & info', 'Un bar de espresso al estilo de Melbourne, con el nombre de los torii bermellón, de una familia cuya casa de té lleva más de un siglo en el monte Inari.')),
 'Vermillion - cafe.': dict(
  ko=('Vermillion – 카페', '더 넓은 자매점. 에스프레소, 말차 라테, 교토 식재료로 만든 브런치를 즐길 수 있습니다.'),
  zh=('Vermillion 咖啡館', '空間更寬敞的姊妹店,提供濃縮咖啡、抹茶拿鐵,以及使用京都食材的早午餐。'),
  fr=('Vermillion – café', 'Le grand café de la même maison : espresso, matcha latte et assiettes de brunch aux produits de Kyoto.'),
  es=('Vermillion – café', 'La cafetería hermana, más grande: espresso, matcha latte y platos de brunch con ingredientes de Kioto.')),
 '祢ざめ家': dict(
  ko=('네자메야', '1540년 창업으로 전해지는 참배길의 식당. 도요토미 히데요시가 이름을 지었다고 합니다. 유부초밥, 장어구이, 메추리 꼬치가 유명합니다.'),
  zh=('祢ざめ家', '據說創業於1540年的參道食堂,店名相傳由豐臣秀吉所取。以稻荷壽司、烤鰻魚和烤鵪鶉串聞名。'),
  fr=('Nezameya', "Une gargote sur l'allée du sanctuaire, dit-on ouverte en 1540 — son nom serait dû à Toyotomi Hideyoshi. Inari-zushi, anguille grillée et brochettes de caille."),
  es=('Nezameya', 'Un comedor en el camino al santuario que, según se cuenta, abrió en 1540; el nombre se atribuye a Toyotomi Hideyoshi. Inari-zushi, anguila a la parrilla y brochetas de codorniz.')),
 '舟和 本店': dict(
  ko=('후나와 본점', '고구마 과자 \'이모요칸\'을 1902년에 처음 만든 가게. 1층에서 사거나 2층 찻집에서 먹을 수 있습니다.'),
  zh=('舟和 本店', '1902年首創番薯羊羹「芋羊羹」的老店。可在一樓購買,或到二樓茶室享用。'),
  fr=('Funawa (boutique principale)', "La maison qui a inventé l'imo-yokan, une douceur à la patate douce, en 1902. Achat au rez-de-chaussée, salon de thé à l'étage."),
  es=('Funawa (tienda principal)', 'La tienda que creó el imo-yokan, un dulce de batata, en 1902. Se compra abajo o se toma arriba, en el salón de té.')),
 '浅草今半 国際通り本店': dict(
  ko=('아사쿠사 이마한 고쿠사이도리 본점', '1895년부터 이어 온 흑모와규 스키야키. 고급 식사이지만 점심 덮밥이라면 부담이 덜합니다.'),
  zh=('淺草今半 國際通本店', '自1895年起供應黑毛和牛壽喜燒。價位較高,午餐的丼飯比較容易入門。'),
  fr=('Asakusa Imahan (Kokusai-dori)', "Sukiyaki de bœuf wagyu noir, servi depuis 1895. Une adresse chic — les bols du déjeuner sont la porte d'entrée la plus simple."),
  es=('Asakusa Imahan (Kokusai-dori)', 'Sukiyaki de ternera wagyu negra, desde 1895. Es un capricho; los cuencos del almuerzo son la forma más fácil de probarlo.')),
 '梅園 浅草本店': dict(
  ko=('우메조노 아사쿠사 본점', '센소지 부속 사찰의 한쪽에서 찻집으로 시작한 1854년 창업 단팥집. 대표 메뉴는 따뜻한 조 떡에 고운 팥소를 얹은 \'아와젠자이\'.'),
  zh=('梅園 淺草本店', '1854年創業的甜品老店,起源於淺草寺塔頭一角的茶屋。招牌是溫熱小米麻糬配細滑紅豆泥的「粟善哉」。'),
  fr=('Umezono (Asakusa)', "Une maison de douceurs née en 1854 comme salon de thé dans un coin d'un temple annexe du Senso-ji. Spécialité : l'awa-zenzai, mochi de millet tiède sous une pâte de haricot rouge lisse."),
  es=('Umezono (Asakusa)', 'Casa de dulces desde 1854, que empezó como puesto de té en un rincón de un subtemplo del Senso-ji. Su especialidad: awa-zenzai, mochi de mijo tibio bajo pasta suave de judía roja.')),
 '七味家本舗 清水本店': dict(
  ko=('시치미야 혼포 기요미즈 본점', '1655년 무렵부터 시치미(일곱 가지 향신료 고춧가루)를 만들어 온 가게. 산넨자카와 기요미즈자카가 만나는 모퉁이에 있습니다. 가벼운 기념품으로 좋습니다.'),
  zh=('七味家本舖 清水本店', '約1655年起調製七味粉的老舖,位於三年坂與清水坂交會的轉角。輕巧好帶的伴手禮。'),
  fr=('Shichimiya Honpo (Kiyomizu)', "Le shichimi (piment aux sept épices) y est mélangé depuis 1655 environ, au coin de Sannenzaka et Kiyomizu-zaka. Un souvenir léger et facile."),
  es=('Shichimiya Honpo (Kiyomizu)', 'Aquí se mezcla shichimi (chile de siete especias) desde hacia 1655, en la esquina de Sannenzaka y Kiyomizu-zaka. Un recuerdo ligero y fácil.')),
 '% ARABICA 京都東山': dict(
  ko=('% ARABICA 교토 히가시야마', '교토에서 시작한 커피 브랜드의 첫 두 매장 중 하나. 절 주변 히가시야마 옛 거리에 있습니다.'),
  zh=('% ARABICA 京都東山', '源自京都的咖啡品牌最早的兩家店之一,位於寺院周邊的東山老街。'),
  fr=('% Arabica Kyoto Higashiyama', "L'un des deux premiers cafés de cette marque née à Kyoto, dans la vieille ville de Higashiyama autour du temple."),
  es=('% Arabica Kyoto Higashiyama', 'Una de las dos primeras tiendas de esta marca de café nacida en Kioto, en el casco antiguo de Higashiyama junto al templo.')),
 '梅園 清水店': dict(
  ko=('우메조노 기요미즈점', '1927년 창업한 교토의 단팥집으로 산넨자카에 있습니다. 달콤한 간장 소스를 바른 미타라시 당고가 유명합니다. 테이블석과 다다미석이 있습니다.'),
  zh=('梅園 清水店', '1927年創業的京都甜品店,位於三年坂。以淋上甜醬油的御手洗糰子聞名。有桌席與榻榻米座位。'),
  fr=('Umezono (Kiyomizu)', "Une maison de douceurs de Kyoto fondée en 1927, sur Sannenzaka. Réputée pour ses mitarashi dango, petites boulettes de riz nappées de sauce soja sucrée. Tables et tatamis."),
  es=('Umezono (Kiyomizu)', 'Casa de dulces de Kioto fundada en 1927, en Sannenzaka. Famosa por sus mitarashi dango, bolitas de arroz con glaseado dulce de soja. Mesas y tatami.')),
 '赤福 本店': dict(
  ko=('아카후쿠 본점', '1707년부터 아카후쿠 떡을 만들어 온 가게. 부드러운 떡 위에 팥소를 얹었고, 세 줄 무늬는 이스즈강을 나타낸다고 합니다. 1877년에 다시 지은 본점은 아침 참배객을 위해 일찍 문을 엽니다.'),
  zh=('赤福 本店', '自1707年起製作赤福餅:柔軟年糕上覆紅豆沙,三道紋路據說象徵五十鈴川。1877年重建的本店為清晨參拜者很早開門。'),
  fr=('Akafuku (boutique principale)', "On y fait l'akafuku mochi depuis 1707 : un gâteau de riz moelleux sous la pâte de haricot rouge, dont les trois sillons évoqueraient la rivière Isuzu. La boutique, reconstruite en 1877, ouvre tôt pour les fidèles du matin."),
  es=('Akafuku (tienda principal)', 'Hacen akafuku mochi desde 1707: pastel de arroz suave bajo pasta de judía roja, cuyos tres surcos evocarían el río Isuzu. La tienda, reconstruida en 1877, abre temprano para quienes rezan por la mañana.')),
 'すし久': dict(
  ko=('스시큐', '1830년대에 문을 연 초밥집으로, 훗날 료칸이 되었습니다. 복원한 건물에서 이스즈강이 보입니다. 꼭 먹어 볼 메뉴는 양념한 가다랑어를 초밥 위에 올린 데코네즈시.'),
  zh=('すし久', '1830年代開業的壽司店,後來成為料理旅館;修復後的建築可眺望五十鈴川。必嚐醃漬鰹魚鋪在醋飯上的「手捏壽司」。'),
  fr=('Sushikyu', "Un comptoir à sushi ouvert dans les années 1830, devenu ensuite ryokan ; le bâtiment restauré donne sur la rivière Isuzu. À goûter : le tekone-zushi, bonite marinée sur riz vinaigré."),
  es=('Sushikyu', 'Una casa de sushi abierta en la década de 1830 que luego fue ryokan; el edificio restaurado da al río Isuzu. Hay que probar el tekone-zushi: bonito marinado sobre arroz avinagrado.')),
 '藤い屋 宮島本店': dict(
  ko=('후지이야 미야지마 본점', '오래된 모미지 만주 가게. 팥소를 넣은 단풍잎 모양 과자를 갓 구운 채로 앉아서 먹을 수 있습니다.'),
  zh=('藤い屋 宮島本店', '歷史悠久的紅葉饅頭老店:包紅豆餡的楓葉形小蛋糕,可坐下品嚐剛出爐的。'),
  fr=('Fujiiya (Miyajima)', "Un fabricant de momiji manju de longue date — gâteaux en feuille d'érable fourrés à la pâte de haricot rouge. On peut s'asseoir et les manger tout juste cuits."),
  es=('Fujiiya (Miyajima)', 'Un veterano de los momiji manju: pastelitos en forma de hoja de arce rellenos de judía roja. Se pueden comer recién hechos, sentado.')),
 '牡蠣屋': dict(
  ko=('가키야', '상점가 중심의 굴 전문점. 바로 건너편 지고젠에서 온 굴을 가게 앞 센 불에 굽습니다. 와인도 있습니다.'),
  zh=('牡蠣屋', '位於表參道商店街中心的牡蠣專賣店。來自對岸地御前的牡蠣在店門口以猛火燒烤,也備有葡萄酒。'),
  fr=('Kakiya', "Un spécialiste de l'huître sur la rue commerçante. Les huîtres de Jigozen, juste en face, sont grillées à grand feu devant la porte ; il y a aussi du vin."),
  es=('Kakiya', 'Especialistas en ostras en la calle comercial. Las ostras de Jigozen, justo enfrente, se asan a fuego vivo en la puerta; también hay vino.')),
 'かさの家': dict(
  ko=('가사노야', '1922년 참배길의 여관으로 시작해 우메가에모치를 팔아 온 가게. 팥소를 넣고 매화 무늬를 찍은 구운 떡입니다. 말차를 마실 수 있는 찻집도 있습니다.'),
  zh=('かさの家', '1922年以參道旅館起家,同時販售梅枝餅:包紅豆餡、壓上梅花紋的烤年糕。也有可喝抹茶的茶房。'),
  fr=('Kasanoya', "Ouvert en 1922 comme auberge sur l'allée, il vend l'umegae-mochi — gâteau de riz grillé fourré au haricot rouge, marqué d'une fleur de prunier. Salon de thé pour un matcha."),
  es=('Kasanoya', 'Empezó en 1922 como posada en el camino y vende umegae-mochi: pastel de arroz a la plancha relleno de judía roja, marcado con una flor de ciruelo. Tiene salón para tomar matcha.')),
 'スターバックス コーヒー 太宰府天満宮表参道店': dict(
  ko=('스타벅스 다자이후텐만구 오모테산도점', '건축가 구마 겐고가 설계해 2011년에 문을 연 매장. 약 2,000개의 나무 막대를 짜 맞춰 거리에서 안쪽 작은 정원까지 이어집니다.'),
  zh=('星巴克 太宰府天滿宮表參道店', '建築師隈研吾設計、2011年開幕的店鋪,約2,000根木條交錯組合,從街道一路延伸到後方的小庭院。'),
  fr=('Starbucks Dazaifu Tenmangu Omotesando', "Une boutique de 2011 signée Kengo Kuma, faite d'environ 2 000 baguettes de bois entrecroisées qui vont de la rue jusqu'à un petit jardin au fond."),
  es=('Starbucks Dazaifu Tenmangu Omotesando', 'Un local de 2011 del arquitecto Kengo Kuma, hecho con unos 2.000 listones de madera entrelazados que van de la calle a un pequeño jardín al fondo.')),
 'CAFÉ 杜のテラス': dict(
  ko=('카페 모리노 테라스', '남쪽 입구 옆, 경내에 있는 카페. 목재 일부는 신궁 숲에서 자연히 쓰러진 나무로, 의자 등받이에 나무 이름이 새겨져 있습니다.'),
  zh=('CAFÉ 杜之露台', '位於神宮境內南口旁的咖啡館。部分木材來自神宮森林中自然倒下的樹木,椅背上刻有木材的名稱。'),
  fr=('Café Mori no Terrace', "Un café dans l'enceinte, près de l'entrée sud. Une partie du bois vient d'arbres tombés naturellement dans la forêt du sanctuaire ; le dossier des chaises indique l'essence."),
  es=('Café Mori no Terrace', 'Una cafetería dentro del recinto, junto a la entrada sur. Parte de la madera procede de árboles caídos de forma natural en el bosque del santuario, y el respaldo de las sillas indica la especie.')),
 'フォレストテラス明治神宮': dict(
  ko=('포레스트 테라스 메이지 신궁', '남쪽 참배길을 따라 경내에 있는 식당, 휴게소, 기념품 가게.'),
  zh=('森之露台 明治神宮', '位於神宮境內南參道沿線的餐廳、休息處與伴手禮店。'),
  fr=('Forest Terrace Meiji Jingu', "Restaurants, espace de repos et boutiques de souvenirs dans l'enceinte, le long de l'allée sud."),
  es=('Forest Terrace Meiji Jingu', 'Restaurantes, zona de descanso y tiendas de recuerdos dentro del recinto, a lo largo del camino sur.')),
 '吉野本葛 天極堂 奈良本店': dict(
  ko=('덴교쿠도 나라 본점', '1870년 창업한 칡전분(구즈) 제조사가 운영하는 가게로, 도다이지 옛 서문 자리에 있습니다. 구즈 국수, 참깨 두부, 구즈모치 등 부드러운 나라다운 식사.'),
  zh=('吉野本葛 天極堂 奈良本店', '1870年創業的葛粉製造商直營,位於東大寺舊西門遺址。葛粉麵、胡麻豆腐、葛餅——溫和又充滿奈良風味的一餐。'),
  fr=('Tenkyokudo (Nara)', "Tenu par un fabricant d'amidon de kudzu fondé en 1870, sur le site de l'ancienne porte ouest du Todai-ji. Nouilles de kudzu, tofu au sésame et kuzumochi : un repas doux, très Nara."),
  es=('Tenkyokudo (Nara)', 'De un fabricante de almidón de kudzu fundado en 1870, en el lugar de la antigua puerta oeste del Todai-ji. Fideos de kudzu, tofu de sésamo y kuzumochi: una comida suave y muy de Nara.')),
 '工場跡事務室': dict(
  ko=('고조아토 지무시쓰', '등록 문화재인 옛 유산균 음료 공장의 사무실을 고친 카페. 야마토 차 음료와 주말 모닝 세트가 있습니다.'),
  zh=('工場跡事務室', '由登錄文化財——舊乳酸菌飲料工廠的辦公室改建的咖啡館,提供大和茶飲品與週末早餐套餐。'),
  fr=('Kojoato Jimushitsu', "Un café dans le bureau d'une ancienne usine de boisson lactée, bien culturel enregistré. Boissons au thé de Yamato et formule du matin le week-end."),
  es=('Kojoato Jimushitsu', 'Una cafetería en la oficina de una antigua fábrica de bebida láctea, bien cultural registrado. Bebidas de té de Yamato y desayuno de fin de semana.')),
}

FACTS = {  # facts の訳(英語の値 → 各言語)
 'Cash only': dict(ko='현금만 가능', zh='僅收現金', fr='Espèces uniquement', es='Solo efectivo'),
 'Credit cards accepted': dict(ko='신용카드 가능', zh='可刷信用卡', fr='Cartes bancaires acceptées', es='Se aceptan tarjetas'),
 'Reservations by phone': dict(ko='전화 예약 가능', zh='可電話預約', fr='Réservation par téléphone', es='Reservas por teléfono'),
 'Vegetarian and vegan dishes on the menu': dict(ko='채식·비건 메뉴 있음', zh='有素食與純素餐點', fr='Plats végétariens et vegan', es='Platos vegetarianos y veganos'),
 'Plant-based items available': dict(ko='식물성 메뉴 있음', zh='有植物性餐點', fr='Produits végétaux disponibles', es='Opciones de origen vegetal'),
 'Menu has English': dict(ko='영어 메뉴 있음', zh='菜單有英文', fr='Menu avec anglais', es='Menú con inglés'),
}

UI = {  # 画面の言葉
 'ko': dict(h='{city} 성지 근처: 먹고, 마시고, 사기', sub='각 가게의 공식 사이트나 가게가 확인한 정보로 확인했습니다(2026년 11월). 영업시간·가격은 바뀔 수 있으니 공식 사이트를 확인하세요. 광고·순위 없음.',
           kind=dict(cafe='카페', sweets='디저트', meal='식사', souvenir='기념품', experience='체험'), walk='도보 약 {n}분',
           site='공식 사이트', map='지도', sv='가게 앞 보기', ai='AI로 만든 분위기 이미지(가게의 실제 상품이 아닙니다)', photo='사진',
           caps={'Old postcard of the shop': '가게의 옛 그림엽서', 'Typical mitarashi dango, not from this shop': '일반적인 미타라시 당고(이 가게의 것이 아닙니다)', 'Grilled oysters on Miyajima, not necessarily this shop': '미야지마의 굴구이(이 가게라고는 할 수 없습니다)', "Fujiiya's momiji manju": '후지이야의 모미지 만주'}),
 'zh': dict(h='{city}的寺社周邊:吃、喝、買', sub='依各店官網或店家確認過的資訊整理(2026年11月)。營業時間與價格可能變動,出發前請看官網。無付費刊登、無排名。',
           kind=dict(cafe='咖啡', sweets='甜點', meal='用餐', souvenir='伴手禮', experience='體驗'), walk='步行約{n}分鐘',
           site='官方網站', map='地圖', sv='看店門口', ai='AI 生成的氛圍示意圖(並非本店實際商品)', photo='照片',
           caps={'Old postcard of the shop': '本店的舊明信片', 'Typical mitarashi dango, not from this shop': '一般的御手洗糰子(非本店商品)', 'Grilled oysters on Miyajima, not necessarily this shop': '宮島的烤牡蠣(不一定是本店)', "Fujiiya's momiji manju": '藤い屋的紅葉饅頭'}),
 'fr': dict(h='Près des sanctuaires de {city} : manger, boire, acheter', sub="Vérifié sur les sites des boutiques ou des fiches validées par elles (novembre 2026). Horaires et prix changent : voyez le site officiel avant d'y aller. Aucune annonce payante, aucun classement.",
           kind=dict(cafe='Café', sweets='Douceurs', meal='Repas', souvenir='Souvenirs', experience='Expérience'), walk='environ {n} min à pied',
           site='Site officiel', map='Carte', sv='Voir la devanture', ai="Image d'ambiance faite par IA — pas le vrai produit de la boutique", photo='Photo',
           caps={'Old postcard of the shop': 'Ancienne carte postale de la boutique', 'Typical mitarashi dango, not from this shop': "Mitarashi dango typiques, pas de cette boutique", 'Grilled oysters on Miyajima, not necessarily this shop': "Huîtres grillées à Miyajima, pas forcément ici", "Fujiiya's momiji manju": 'Momiji manju de Fujiiya'}),
 'es': dict(h='Cerca de los santuarios de {city}: comer, beber y comprar', sub='Comprobado en las webs de las tiendas o en fichas validadas por ellas (noviembre de 2026). Horarios y precios cambian: mira la web oficial antes de ir. Sin anuncios pagados ni rankings.',
           kind=dict(cafe='Café', sweets='Dulces', meal='Comida', souvenir='Recuerdos', experience='Experiencia'), walk='unos {n} min a pie',
           site='Web oficial', map='Mapa', sv='Ver la fachada', ai='Imagen de ambiente hecha con IA: no es el producto real de la tienda', photo='Foto',
           caps={'Old postcard of the shop': 'Antigua postal de la tienda', 'Typical mitarashi dango, not from this shop': 'Mitarashi dango típicos, no de esta tienda', 'Grilled oysters on Miyajima, not necessarily this shop': 'Ostras asadas en Miyajima, no necesariamente aquí', "Fujiiya's momiji manju": 'Momiji manju de Fujiiya'}),
}
