// マイお守り帳の保存場所(端末の中だけ)と、1年後のお知らせ(端末の中だけで出す通知。サーバーは使わない)。
// 通知の許可は、ユーザーが「1年後に知らせる」を押したときに初めて聞く(アプリを開いただけでは聞かない)。
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { makeBook } from "./omamori.js";

export const notifier = {
  async ask() {
    try {
      const now = await Notifications.getPermissionsAsync();
      if (now.granted) return true;
      const r = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
      return !!r.granted;
    } catch { return false; }
  },
  schedule: (date, title, body) => Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  }),
  cancel: (id) => Notifications.cancelScheduledNotificationAsync(id),
};

export const book = makeBook(AsyncStorage, notifier);
