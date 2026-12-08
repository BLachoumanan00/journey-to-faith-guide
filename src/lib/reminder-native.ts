import { Capacitor } from "@capacitor/core";
import {
  buildDatedReminderNotifications,
  frenchReminderContent,
  parseReminderTime,
  REMINDER_CHANNEL_ID,
  REMINDER_NOTIFICATION_ID,
  REMINDER_SCHEDULE_DAYS,
  TEST_REMINDER_NOTIFICATION_ID,
  type ReminderSettings,
} from "@/lib/study-reminder";

export type NativeReminderStatus = "web" | "disabled" | "scheduled" | "permission-required" | "exact-permission-required";

async function plugin() {
  return (await import("@capacitor/local-notifications")).LocalNotifications;
}

async function prepareAndroidChannel(LocalNotifications: Awaited<ReturnType<typeof plugin>>) {
  if (Capacitor.getPlatform() !== "android") return;
  await LocalNotifications.createChannel({
    id: REMINDER_CHANNEL_ID,
    name: "Alarme d’étude et verset du jour",
    description: "Rappel quotidien en français avec le verset biblique du jour.",
    importance: 5,
    visibility: 1,
    sound: "study_alarm",
    vibration: true,
  });
}

async function permissionsGranted(LocalNotifications: Awaited<ReturnType<typeof plugin>>, requestPermission: boolean): Promise<NativeReminderStatus | null> {
  let permission = await LocalNotifications.checkPermissions();
  if (permission.display !== "granted" && requestPermission) permission = await LocalNotifications.requestPermissions();
  if (permission.display !== "granted") return "permission-required";
  if (Capacitor.getPlatform() === "android") {
    let exact = await LocalNotifications.checkExactNotificationSetting();
    if (exact.exact_alarm !== "granted" && requestPermission) exact = await LocalNotifications.changeExactNotificationSetting();
    if (exact.exact_alarm !== "granted") return "exact-permission-required";
  }
  return null;
}

export async function syncNativeReminder(settings: ReminderSettings, requestPermission = false): Promise<NativeReminderStatus> {
  if (!Capacitor.isNativePlatform()) return "web";
  const LocalNotifications = await plugin();
  const oldNotifications = Array.from({ length: REMINDER_SCHEDULE_DAYS }, (_, index) => ({ id: REMINDER_NOTIFICATION_ID + index }));
  await LocalNotifications.cancel({ notifications: oldNotifications });
  if (!settings.enabled || !parseReminderTime(settings.time)) return "disabled";
  const denied = await permissionsGranted(LocalNotifications, requestPermission);
  if (denied) return denied;
  await prepareAndroidChannel(LocalNotifications);
  await LocalNotifications.schedule({ notifications: buildDatedReminderNotifications(settings, new Date()) });
  return "scheduled";
}

export async function scheduleNativeReminderTest(message: string): Promise<NativeReminderStatus> {
  if (!Capacitor.isNativePlatform()) return "web";
  const LocalNotifications = await plugin();
  const denied = await permissionsGranted(LocalNotifications, true);
  if (denied) return denied;
  await prepareAndroidChannel(LocalNotifications);
  await LocalNotifications.cancel({ notifications: [{ id: TEST_REMINDER_NOTIFICATION_ID }] });
  const at = new Date(Date.now() + 5000);
  const content = frenchReminderContent(message, at);
  await LocalNotifications.schedule({
    notifications: [{
      id: TEST_REMINDER_NOTIFICATION_ID,
      title: content.title,
      body: content.body,
      largeBody: content.body,
      channelId: REMINDER_CHANNEL_ID,
      sound: "study_alarm",
      schedule: { at, allowWhileIdle: true, isExactNotification: true, isExactMandatory: true },
    }],
  });
  return "scheduled";
}
