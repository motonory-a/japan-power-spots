// 受付で見せる日英カード。日本語は店の人が読む文、英語は利用者が意味を確かめる文。
// 音声は端末の読み上げ機能(expo-speech)で日本語を読む。音声ファイルは作らない・持たない。
// free=true は無料。ほかは買い切りで使える。
export const CARDS = [
  { id: "tattoo", free: true, ja: "タトゥーがあります。入浴できますか？", en: "I have a tattoo. May I use the bath?" },
  { id: "cover", free: false, ja: "タトゥーをシールで隠せば、入浴できますか？", en: "May I bathe if I cover my tattoo with a sticker?" },
  { id: "private", free: false, ja: "貸切風呂はありますか？", en: "Do you have a private bath?" },
  { id: "towel", free: true, ja: "タオルを借りたいです。", en: "I would like to rent a towel." },
  { id: "price", free: false, ja: "料金はいくらですか？", en: "How much does it cost?" },
  { id: "dayuse", free: false, ja: "泊まらずに入浴だけできますか？", en: "Can I bathe here without staying overnight?" },
];
export const SPEECH_LANG = "ja-JP";
