import { describe, expect, it } from "vitest";
import { normalizeReminderSettings, parseReminderTime, shouldFireReminder } from "./study-reminder";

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
});
