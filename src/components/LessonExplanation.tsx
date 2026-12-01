import { lessonExplanation, type Lesson } from "@/lib/study";
import { useLang } from "@/lib/i18n";

export function LessonExplanation({ lesson }: { lesson: Lesson }) {
  const { lang, t } = useLang();
  const explanation = lessonExplanation(lesson, lang);
  if (!explanation) return null;
  return <section className="mt-7 border-t border-border pt-6">
    <h3 className="font-serif text-2xl text-ribbon">{t("explanation")}</h3>
    {explanation.split(/\n+/).map((paragraph, index) => <p key={index} className="mt-3 text-base leading-relaxed text-ink/90">{paragraph}</p>)}
  </section>;
}