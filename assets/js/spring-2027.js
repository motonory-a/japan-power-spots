// HARU-SPOT-241, parts 1 and 2. Dates are local, inclusive. No yearly recurrence.
(() => {
  const panel = document.getElementById('spring-2027');
  const rows = [
    [1,"京都・吉田神社","節分祭","2027-02-02","2027-02-04","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [2,"京都・須賀神社","節分祭","2027-02-02","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [3,"京都・聖護院門跡","聖護院節分会","2027-02-02","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [4,"京都・満足稲荷神社","節分祭","2027-02-02","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [5,"京都・八坂神社","節分祭","2027-02-02","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [6,"京都・引接寺（千本ゑんま堂）","節分会","2027-02-02","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [7,"京都・壬生寺","壬生寺節分会","2027-02-02","2027-02-04","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [8,"京都・鞍馬寺","節分追儺式","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [9,"京都・下鴨神社","節分祭","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [10,"京都・平安神宮","節分行事","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [11,"京都・六波羅蜜寺","節分会","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [12,"京都・智積院","節分会","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [13,"京都・法住寺","節分会","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [14,"京都・千本釈迦堂","おかめ福節分会","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [15,"京都・北野天満宮","節分祭","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [16,"京都・白峯神宮","柊大明神祭・節分祭","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [17,"京都・護王神社","節分祭","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [18,"京都・廬山寺","追儺式鬼法楽","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [19,"京都・天龍寺","天龍寺節分会","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [20,"京都・大覚寺","節分会 （星まつり）","2027-02-03","2027-02-03","https://ja.kyoto.travel/event/single.php?event_id=7063"],
    [21,"三重・桑名宗社","節分祭・豆撒き","2027-02-03","2027-02-03","https://www.kuwanasousha.org/3148/"],
    [22,"千葉・千葉神社","節分祭","2027-02-03","2027-02-03","https://www.chibajinja.com/shinji/setsubun/index.html"],
    [23,"神奈川・中山杉山神社","節分祭・初午祭・杜の縁市","2027-02-07","2027-02-07","https://www.nakayama-sugiyama.jp/r9_setsubun/"],
    [24,"東京・亀有香取神社","節分祭","2027-02-07","2027-02-07","https://kameari-katori.or.jp/setubun/"],
    [25,"埼玉・川越大師 喜多院","節分会","2027-02-03","2027-02-03","https://kitain.net/information/annual-events/03-feb/"],
    [26,"神奈川・川崎大師平間寺","節分会","2027-02-03","2027-02-03","https://www.kawasakidaishi.com/event/feb/setsubune/"],
    [27,"奈良・金峯山寺","節分会・鬼火の祭典","2027-02-03","2027-02-03","https://yoshino-kankou.jp/onifes/"],
    [28,"福岡市博多区・住吉神社","節分祭（豆まき）","2027-02-03","2027-02-03","https://www.crossroadfukuoka.jp/event/10868"],
    [29,"兵庫・中山寺","星祭節分会・除災招福豆まき式","2027-02-03","2027-02-03","https://www.nakayamadera.or.jp/event/setsubun.html"],
    [30,"和歌山・紀三井寺","節分・大豆まき","2027-02-03","2027-02-03","https://www.wakayama-kanko.or.jp/events/detail_3121.html"],
    [31,"大阪・堂島薬師堂","節分お水汲み祭り","2027-02-03","2027-02-03","https://www.kita-shinchi.org/omizukumi.html"],
    [32,"東京・目黒 大圓寺","星祭節分会（要予約、1月末締切）","2027-02-03","2027-02-03","https://meguro-daienji.com/schedule/%E7%AF%80%E5%88%86%E4%BC%9A/"],
    [33,"奈良・帯解寺","節分星祭","2027-02-03","2027-02-03","https://obitokedera.or.jp/gyouji/id270/"],
    [34,"広島・観現寺","節分開運星祭法要","2027-02-03","2027-02-03","https://kangenji.com/kangenji-setsubun2027/"],
    [35,"山口・防府天満宮","梅まつり","2027-02-21","2027-03-07","https://yamaguchi-tourism.jp/event/detail_17459.html"],
    [36,"福岡・綱敷天満宮","しいだ梅祭り（天神市は2/20・21）","2027-02-10","2027-03-10","https://www.crossroadfukuoka.jp/event/13571"],
    [37,"京都・北野天満宮","梅花祭","2027-02-25","2027-02-25","https://ja.kyoto.travel/event/single.php?event_id=2595"],
    [38,"滋賀・石山寺","梅つくし","2027-02-18","2027-03-18","https://www.ishiyamadera.or.jp/guide/event/umetsukushi"],
    [39,"滋賀・石山寺","桜まいり","2027-03-19","2027-04-11","https://www.ishiyamadera.or.jp/guide/event/umetsukushi"],
    [40,"京都・清水寺","春の夜間特別拝観（桜の時期）","2027-03-26","2027-04-04","https://www.kiyomizudera.or.jp/event/yakan.php"]
  ];
  const groups = ['節分','梅','桜の時期'];
  const day = 86400000;
  const jst = 9 * 3600000;
  const dateLabel = iso => Number(iso.slice(5,7))+'月'+Number(iso.slice(8))+'日';
  const make = (tag, text) => {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  };
  let last, timer;
  function update() {
    clearTimeout(timer);
    const now = Date.now() + jst;
    const today = new Date(now).toISOString().slice(0,10);
    if (today <= '2027-04-11') timer = setTimeout(update, day - now % day + 50);
    if (today === last) return;
    last = today;
    const list = panel.querySelector('.spring-events');
    const opened = new Set([...list.querySelectorAll('details[open]')].map(d=>d.dataset.group));
    list.replaceChildren();
    const items = rows.filter(r=>r[4]>=today).sort((a,b)=>a[3].localeCompare(b[3])||a[0]-b[0]);
    panel.hidden = !items.length;
    groups.forEach((label,group)=>{
      const events = items.filter(([id])=>(id<=34?0:id<=38?1:2)===group);
      if (!events.length) return;
      const block = document.createElement('details');
      block.dataset.group = label;
      block.open = opened.has(label);
      block.append(make('summary',label+'（'+events.length+'件）'));
      for (const [id,place,title,start,end,url] of events) {
        const article = document.createElement('article');
        article.dataset.event = id;
        const link = make('a',place+'　'+(id===36 && today>'2027-02-21'?'しいだ梅祭り':title)+' ↗');
        link.href = url;
        link.rel = 'noreferrer';
        const date = dateLabel(start)+(start===end?'':'～'+dateLabel(end));
        article.append(make('strong',date),link);
        block.append(article);
      }
      list.append(block);
    });
  }
  addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
  update();
})();
