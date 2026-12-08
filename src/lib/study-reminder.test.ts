import { describe, expect, it } from "vitest";
import { dailyVerse } from "./daily-verse";
import { buildDatedReminderNotifications, frenchReminderContent, normalizeReminderSettings, parseReminderTime, shouldFireReminder } from "./study-reminder";

describe("study alarm rules", () => {
  it("accepts every valid hour and minute and rejects invalid times", () => {
    expect(parseReminderTime("00:00")).toEqual({ hour: 0, minute: 0 });
    expect(parseReminderTime("23:59")).toEqual({ hour: 23, minute: 59 });
    expect(parseReminderTime("24:00")).toBeNull();
    expect(parseReminderTime("08:60")).toBeNull();
  });

  it("fires at the personalized time", () => {
    const settings = { enabled: true, time: "07:45", message: "Ma prière" };
    expect(shouldFireReminder(new Date(2026, 11, 4, 7, 45), settings, null)).toBe(true);
    expect(shouldFireReminder(new Date(2026, 11, 4, 7, 46), settings, null)).toBe(false);
  });

  it("fires only once for the same daily occurrence", () => {
    const settings = { enabled: true, time: "08:00", message: "Étude" };
    const now = new Date(2026, 11, 4, 8, 0, 30);
    expect(shouldFireReminder(now, settings, "2026-12-04 08:00")).toBe(false);
    expect(shouldFireReminder(new Date(2026, 11, 5, 8, 0), settings, "2026-12-04 08:00")).toBe(true);
  });

  it("never fires when disabled", () => {
    expect(shouldFireReminder(new Date(2026, 11, 4, 8, 0), { enabled: false, time: "08:00", message: "x" }, null)).toBe(false);
  });

  it("restores a safe personalized message and rejects malformed stored values", () => {
    expect(normalizeReminderSettings({ enabled: true, time: "bad", message: "  Bonjour  " })).toEqual({ enabled: true, time: "08:00", message: "Bonjour" });
    expect(normalizeReminderSettings(null, "Custom fallback").message).toBe("Custom fallback");
  });

  it("uses the home screen's French verse in the Android notification", () => {
    const date = new Date(2026, 11, 8, 8, 0);
    const content = frenchReminderContent("Ma prière", date);
    const verse = dailyVerse(date).fr;
    expect(content.title).toBe("Bible en Main — Verset du jour");
    expect(content.body).toBe(`Ma prière\n\n${verse.reference}\n« ${verse.text} »`);
  });

  it("schedules each occurrence with the verse for its own date", () => {
    const now = new Date(2026, 11, 8, 9, 0);
    const notifications = buildDatedReminderNotifications({ enabled: true, time: "08:00", message: "Étude" }, now, 3);
    expect(notifications).toHaveLength(3);
    expect(new Set(notifications.map((item) => item.id)).size).toBe(3);
    notifications.forEach((item, index) => {
      const expectedDate = new Date(2026, 11, 9 + index, 8, 0);
      expect(item.schedule.at).toEqual(expectedDate);
      expect(item.body).toContain(dailyVerse(expectedDate).fr.text);
      expect(item.title).toContain("Verset du jour");
      expect(item.sound).toBe("study_alarm");
    });
  });

  it("keeps today's alarm when its time is still ahead", () => {
    const now = new Date(2026, 11, 8, 6, 0);
    const [first] = buildDatedReminderNotifications({ enabled: true, time: "08:00", message: "Étude" }, now, 1);
    expect(first?.schedule.at).toEqual(new Date(2026, 11, 8, 8, 0));
  });
});
