import { toast } from "sonner";

export function playReminderChime() {
  try {
    const AudioContextClass = window.AudioContext;
    const context = new AudioContextClass();
    const start = context.currentTime;
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start + index * 0.18);
      gain.gain.linearRampToValueAtTime(0.16, start + index * 0.18 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + index * 0.18 + 0.65);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start + index * 0.18);
      oscillator.stop(start + index * 0.18 + 0.7);
    });
    window.setTimeout(() => void context.close(), 1800);
  } catch {
    // The notification and visible reminder still work when audio is unavailable.
  }
}

export function showWebReminder(message: string) {
  toast(message, { duration: 12_000 });
  playReminderChime();
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification("Bible en Main", { body: message, icon: "/favicon.png", tag: "study-reminder" });
    } catch {
      // Some mobile browsers expose Notification but only allow service-worker notifications.
    }
  }
}

export async function requestWebNotificationPermission() {
  if (!("Notification" in window)) return "unsupported" as const;
  return Notification.requestPermission();
}
