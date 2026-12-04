import { Capacitor } from "@capacitor/core";
import { useEffect } from "react";
import { syncNativeReminder } from "@/lib/reminder-native";
import { showWebReminder } from "@/lib/reminder-web";
import {
  loadReminderSettings,
  REMINDER_LAST_FIRED_KEY,
  reminderOccurrenceKey,
  shouldFireReminder,
} from "@/lib/study-reminder";

export function useStudyReminder() {
  useEffect(() => {
    let disposed = false;
    const settings = loadReminderSettings();
    if (Capacitor.isNativePlatform()) {
      void syncNativeReminder(settings).catch(() => undefined);
      return () => { disposed = true; };
    }

    const check = () => {
      if (disposed) return;
      const current = loadReminderSettings();
      const now = new Date();
      const lastFired = window.localStorage.getItem(REMINDER_LAST_FIRED_KEY);
      if (!shouldFireReminder(now, current, lastFired)) return;
      window.localStorage.setItem(REMINDER_LAST_FIRED_KEY, reminderOccurrenceKey(now));
      showWebReminder(current.message);
    };

    check();
    const interval = window.setInterval(check, 15_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("bem-reminder-updated", check);
    return () => {
      disposed = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("bem-reminder-updated", check);
    };
  }, []);
}
