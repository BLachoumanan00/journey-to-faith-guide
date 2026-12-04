import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Moon, ShieldCheck, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useLang } from "@/lib/i18n";
import appIcon from "@/assets/app-icon.png.asset.json";
import { useRoles, useSessionUser } from "@/hooks/useSession";
import { useStudyReminder } from "@/hooks/useStudyReminder";

const NAV = [
  { to: "/parcours", label: { fr: "Parcours", en: "Journey" } },
  { to: "/lecons", label: { fr: "Leçons", en: "Lessons" } },
  { to: "/bible", label: { fr: "Bible", en: "Bible" } },
  { to: "/etude", label: { fr: "Étude", en: "Study" } },
  { to: "/journal", label: { fr: "Journal", en: "Journal" } },
  { to: "/mentor", label: { fr: "Mentor", en: "Mentor" } },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  useStudyReminder();
  const { lang, setLang, t } = useLang();
  const { user } = useSessionUser();
  const roles = useRoles(user?.id);
  const [day, setDayState] = useState(false);
  useEffect(() => { setDayState(document.documentElement.classList.contains("day")); }, []);
  const setDay = (next: boolean) => {
    setDayState(next);
    document.documentElement.classList.toggle("day", next);
    try { localStorage.setItem("theme", next ? "day" : "night"); } catch { /* storage unavailable */ }
  };

  return (
    <div className="min-h-screen text-ink">
      <header className="mx-auto flex max-w-md items-end justify-between px-6 pt-8 pb-6">
        <Link to="/parcours" className="flex min-w-0 items-center gap-3">
          <img src={appIcon.url} alt="" className="size-12 shrink-0 rounded-xl shadow-[0_0_24px_-4px_var(--ribbon)]" />
          <span className="block min-w-0">
          <span className="eyebrow">{t("eyebrow")}</span>
          <h1 className="mt-1 font-serif text-3xl font-medium leading-tight">{t("appName")}</h1>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setDay(!day)}
          aria-label={day ? (lang === "fr" ? "Mode nuit" : "Night mode") : (lang === "fr" ? "Mode jour" : "Day mode")}
          className="rounded-lg border border-ribbon/40 p-1.5 text-ribbon"
        >
          {day ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </button>
        <button
          type="button"
          onClick={() => setLang(lang === "fr" ? "en" : "fr")}
          className="rounded-lg bg-ribbon px-2.5 py-1 text-xs font-medium text-paper"
        >
          {lang === "fr" ? "FR / EN" : "EN / FR"}
        </button>
        </div>
      </header>

      {roles.data?.includes("admin") && (
        <div className="mx-auto max-w-md px-6 pb-6">
          <Button asChild variant="outline" className="w-full border-ribbon text-ribbon">
            <Link to="/admin"><ShieldCheck />Administration</Link>
          </Button>
        </div>
      )}

      <main className="mx-auto max-w-md px-6 pb-32">{children}
        <footer className="mt-10 flex flex-wrap gap-5 border-t border-border pt-5 text-xs text-clay">
          <Link to="/android" className="underline">{lang === "fr" ? "Instructions Android" : "Android instructions"}</Link>
          <Link to="/profil" className="underline">{lang === "fr" ? "Mon compte" : "My account"}</Link>
          {roles.data?.includes("admin") && <Link to="/admin" className="text-ribbon underline">Administration</Link>}
        </footer>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-ribbon/25 bg-paper/95 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className="min-w-0 flex-1">
              {({ isActive }) => (
                <span
                  className={[
                    "mx-auto flex w-fit max-w-full flex-col items-center gap-1 rounded-lg px-1 py-1.5 transition-colors",
                    isActive ? "bg-ribbon text-paper shadow-[0_0_18px_-4px_var(--ribbon)]" : "text-clay",
                  ].join(" ")}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wide">{item.label[lang]}</span>
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
