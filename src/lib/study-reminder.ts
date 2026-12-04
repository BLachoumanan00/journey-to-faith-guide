export const REMINDER_STORAGE_KEY = "bem-study-reminder-v1";
export const REMINDER_LAST_FIRED_KEY = "bem-study-reminder-last-fired-v1";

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
