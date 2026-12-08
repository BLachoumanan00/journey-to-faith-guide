import { dailyVerse } from "@/lib/daily-verse";

export const REMINDER_STORAGE_KEY = "bem-study-reminder-v1";
export const REMINDER_LAST_FIRED_KEY = "bem-study-reminder-last-fired-v1";
export const REMINDER_NOTIFICATION_ID = 41024;
export const TEST_REMINDER_NOTIFICATION_ID = 42000;
export const REMINDER_CHANNEL_ID = "bible-study-alarm-v1";
export const REMINDER_SCHEDULE_DAYS = 366;

export type ReminderSettings = {
  enabled: boolean;
  time: string;
  message: string;
};

export const DEFAULT_REMINDER: ReminderSettings = {
  enabled: false,
  time: "08:00",
  message: "Un moment avec la Bible vous attend.",
};

export function parseReminderTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

export function normalizeReminderSettings(value: unknown, fallbackMessage = DEFAULT_REMINDER.message): ReminderSettings {
  if (!value || typeof value !== "object") return { ...DEFAULT_REMINDER, message: fallbackMessage };
  const candidate = value as Partial<ReminderSettings>;
  const message = typeof candidate.message === "string" ? candidate.message.trim().slice(0, 140) : "";
  return {
    enabled: candidate.enabled === true,
    time: typeof candidate.time === "string" && parseReminderTime(candidate.time) ? candidate.time : "08:00",
    message: message || fallbackMessage,
  };
}

export function loadReminderSettings(fallbackMessage?: string): ReminderSettings {
  try {
    const raw = window.localStorage.getItem(REMINDER_STORAGE_KEY);
    return normalizeReminderSettings(raw ? JSON.parse(raw) : null, fallbackMessage);
  } catch {
    return normalizeReminderSettings(null, fallbackMessage);
  }
}

export function saveReminderSettings(settings: ReminderSettings) {
  window.localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(settings));
}

export function reminderOccurrenceKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function shouldFireReminder(now: Date, settings: ReminderSettings, lastFiredKey: string | null) {
  if (!settings.enabled || !parseReminderTime(settings.time)) return false;
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const occurrence = reminderOccurrenceKey(now);
  return currentTime === settings.time && occurrence !== lastFiredKey;
}

export function frenchReminderContent(message: string, date: Date) {
  const verse = dailyVerse(date).fr;
  return {
    title: "Bible en Main — Verset du jour",
    body: `${message.trim()}\n\n${verse.reference}\n« ${verse.text} »`,
  };
}

export function buildDatedReminderNotifications(settings: ReminderSettings, now: Date, days = REMINDER_SCHEDULE_DAYS) {
  const time = parseReminderTime(settings.time);
  if (!settings.enabled || !time) return [];
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate(), time.hour, time.minute, 0, 0);
  if (first.getTime() <= now.getTime()) first.setDate(first.getDate() + 1);
  return Array.from({ length: days }, (_, index) => {
    const at = new Date(first);
    at.setDate(first.getDate() + index);
    const content = frenchReminderContent(settings.message, at);
    return {
      id: REMINDER_NOTIFICATION_ID + index,
      title: content.title,
      body: content.body,
      largeBody: content.body,
      channelId: REMINDER_CHANNEL_ID,
      sound: "study_alarm",
      schedule: { at, allowWhileIdle: true, isExactNotification: true, isExactMandatory: true },
    };
  });
}
