import { Capacitor } from "@capacitor/core";
import { parseReminderTime, type ReminderSettings } from "@/lib/study-reminder";

const REMINDER_ID = 41024;
const TEST_REMINDER_ID = 41025;

export type NativeReminderStatus = "web" | "disabled" | "scheduled" | "permission-required" | "exact-permission-required";

async function plugin() {
  return (await import("@capacitor/local-notifications")).LocalNotifications;
}

export async function syncNativeReminder(settings: ReminderSettings, requestPermission = false): Promise<NativeReminderStatus> {
  if (!Capacitor.isNativePlatform()) return "web";
  const LocalNotifications = await plugin();
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
  if (!settings.enabled) return "disabled";

  let permission = await LocalNotifications.checkPermissions();
  if (permission.display !== "granted" && requestPermission) {
    permission = await LocalNotifications.requestPermissions();
  }
  if (permission.display !== "granted") return "permission-required";

  if (Capacitor.getPlatform() === "android") {
    let exact = await LocalNotifications.checkExactNotificationSetting();
    if (exact.exact_alarm !== "granted" && requestPermission) {
      exact = await LocalNotifications.changeExactNotificationSetting();
    }
    if (exact.exact_alarm !== "granted") return "exact-permission-required";
  }

  const time = parseReminderTime(settings.time);
  if (!time) return "disabled";
  await LocalNotifications.schedule({
    notifications: [{
      id: REMINDER_ID,
      title: "Bible en Main",
      body: settings.message,
      largeBody: settings.message,
      schedule: { on: { hour: time.hour, minute: time.minute, second: 0 }, repeats: true, allowWhileIdle: true },
    }],
  });
  return "scheduled";
}

export async function scheduleNativeReminderTest(message: string): Promise<NativeReminderStatus> {
  if (!Capacitor.isNativePlatform()) return "web";
  const LocalNotifications = await plugin();
  let permission = await LocalNotifications.checkPermissions();
  if (permission.display !== "granted") permission = await LocalNotifications.requestPermissions();
  if (permission.display !== "granted") return "permission-required";
  await LocalNotifications.cancel({ notifications: [{ id: TEST_REMINDER_ID }] });
  await LocalNotifications.schedule({
    notifications: [{
      id: TEST_REMINDER_ID,
      title: "Bible en Main — test",
      body: message,
      schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
    }],
  });
  return "scheduled";
}
