import { Link } from "@tanstack/react-router";
import { BookOpenText } from "lucide-react";
import { dailyVerse } from "@/lib/daily-verse";
import { useLang } from "@/lib/i18n";

export function DailyVerse({ readerLink = false }: { readerLink?: boolean }) {
  const { lang } = useLang();
  const verse = dailyVerse(new Date())[lang];

  return (
    <section className="rounded-xl border border-ribbon/30 bg-card p-5" aria-labelledby="daily-verse-title">
      <div className="flex items-center gap-2 text-ribbon">
        <BookOpenText className="size-4" aria-hidden="true" />
        <h2 id="daily-verse-title" className="eyebrow !text-ribbon">
          {lang === "fr" ? "Verset du jour" : "Verse of the day"}
        </h2>
      </div>
      <blockquote className="mt-3 font-serif text-xl leading-relaxed">« {verse.text} »</blockquote>
      <p className="mt-3 text-sm font-semibold text-ribbon">{verse.reference}</p>
      {readerLink && (
        <Link to="/bible" className="mt-4 inline-block text-sm font-medium text-clay underline underline-offset-4">
          {lang === "fr" ? "Ouvrir la Bible" : "Open the Bible"} →
        </Link>
      )}
    </section>
  );
}
