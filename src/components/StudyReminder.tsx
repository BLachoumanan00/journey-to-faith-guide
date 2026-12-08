import { Capacitor } from "@capacitor/core";
import { AlarmClock, BellRing } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { scheduleNativeReminderTest, syncNativeReminder } from "@/lib/reminder-native";
import { requestWebNotificationPermission, showWebReminder } from "@/lib/reminder-web";
import {
  loadReminderSettings,
  normalizeReminderSettings,
  saveReminderSettings,
  type ReminderSettings,
} from "@/lib/study-reminder";
import { useLang } from "@/lib/i18n";

export function StudyReminder() {
  const { lang } = useLang();
  const fr = lang === "fr";
  const fallback = fr ? "Un moment avec la Bible vous attend." : "A moment with the Bible is waiting for you.";
  const [settings, setSettings] = useState<ReminderSettings>({ enabled: false, time: "08:00", message: fallback });
  const [pending, setPending] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    setSettings(loadReminderSettings(fallback));
    setNative(Capacitor.isNativePlatform());
    // The default message follows the selected language only when no setting exists yet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    const clean = normalizeReminderSettings(settings, fallback);
    setPending(true);
    setSettings(clean);
    try {
      saveReminderSettings(clean);
      window.dispatchEvent(new Event("bem-reminder-updated"));
      if (native) {
        const status = await syncNativeReminder(clean, true);
        if (status === "scheduled") toast.success(fr ? `Alarme réglée chaque jour à ${clean.time}.` : `Alarm set for ${clean.time} every day.`);
        else if (status === "permission-required") toast.error(fr ? "Autorisez les notifications Android pour entendre l’alarme." : "Allow Android notifications to hear the alarm.");
        else if (status === "exact-permission-required") toast.error(fr ? "Autorisez les alarmes exactes dans Android, puis enregistrez de nouveau." : "Allow exact alarms in Android, then save again.");
        else toast.success(fr ? "Alarme désactivée." : "Alarm switched off.");
      } else if (clean.enabled) {
        const permission = await requestWebNotificationPermission();
        if (permission === "denied") toast.error(fr ? "Alarme enregistrée dans l’application, mais les notifications du navigateur sont bloquées." : "Alarm saved in the app, but browser notifications are blocked.");
        else toast.success(fr ? `Alarme réglée à ${clean.time}. Gardez l’application ouverte.` : `Alarm set for ${clean.time}. Keep the app open.`);
      } else {
        toast.success(fr ? "Alarme désactivée." : "Alarm switched off.");
      }
    } catch {
      toast.error(fr ? "Le réglage est conservé, mais la notification n’a pas pu être programmée." : "Your setting was saved, but the notification could not be scheduled.");
    } finally {
      setPending(false);
    }
  };

  const test = async () => {
    setPending(true);
    try {
      if (native) {
        const status = await scheduleNativeReminderTest(normalizeReminderSettings(settings, fallback).message);
        if (status === "scheduled") toast.success(fr ? "Test dans 5 secondes. Vous pouvez fermer l’application." : "Test in 5 seconds. You may close the app.");
        else if (status === "exact-permission-required") toast.error(fr ? "Autorisez aussi les alarmes exactes dans Android." : "Also allow exact alarms in Android.");
        else toast.error(fr ? "Autorisez d’abord les notifications Android." : "Allow Android notifications first.");
      } else {
        await requestWebNotificationPermission();
        showWebReminder(normalizeReminderSettings(settings, fallback).message);
      }
    } catch {
      toast.error(fr ? "Le test de l’alarme a échoué." : "The alarm test failed.");
    } finally {
      setPending(false);
    }
  };

  return (
    <section id="alarme" className="scroll-mt-6 border-t border-border pt-6">
      <div className="flex items-center gap-2">
        <AlarmClock className="size-5 text-ribbon" aria-hidden="true" />
        <h2 className="font-serif text-xl">{fr ? "Alarme d’étude" : "Study alarm"}</h2>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-clay">
        {fr
          ? "Choisissez l’heure et votre message. La notification ajoute automatiquement le verset du jour en français."
          : "Choose the time and your message. The notification automatically adds the day’s verse in French."}
      </p>
      <div className="mt-5 flex items-center justify-between gap-4">
        <label htmlFor="study-alarm-enabled" className="text-sm font-medium">{fr ? "Alarme quotidienne" : "Daily alarm"}</label>
        <Switch id="study-alarm-enabled" checked={settings.enabled} onCheckedChange={(enabled) => setSettings((current) => ({ ...current, enabled }))} />
      </div>
      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor="study-alarm-time" className="text-sm font-medium">{fr ? "Heure" : "Time"}</label>
          <input id="study-alarm-time" type="time" required value={settings.time} onChange={(event) => setSettings((current) => ({ ...current, time: event.target.value }))} className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-ring/30" />
        </div>
        <div>
          <label htmlFor="study-alarm-message" className="text-sm font-medium">{fr ? "Message personnalisé" : "Personalized message"}</label>
          <textarea id="study-alarm-message" required maxLength={140} rows={3} value={settings.message} onChange={(event) => setSettings((current) => ({ ...current, message: event.target.value }))} className="mt-2 w-full resize-none rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-ring/30" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" onClick={() => void save()} disabled={pending || !settings.time || !settings.message.trim()}>{pending ? (fr ? "Enregistrement…" : "Saving…") : (fr ? "Enregistrer l’alarme" : "Save alarm")}</Button>
        <Button type="button" variant="outline" onClick={() => void test()} disabled={pending || !settings.message.trim()}><BellRing />{fr ? "Tester" : "Test"}</Button>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-clay">
        {native
          ? (fr ? "Android peut faire sonner ce rappel même application fermée. Autorisez les notifications et les alarmes exactes lorsque le téléphone le demande." : "Android can sound this reminder even when the app is closed. Allow notifications and exact alarms when your phone asks.")
          : (fr ? "Dans le navigateur, l’application doit être ouverte à l’heure choisie. Pour une alarme application fermée, utilisez le nouvel APK Android." : "In the browser, the app must be open at the chosen time. For an alarm while closed, use the new Android APK.")}
      </p>
    </section>
  );
}
