import { Download, FileCheck2, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deliverFile } from "@/lib/download";
import { useLang } from "@/lib/i18n";
import { buildLessonsOfflineHtml } from "@/lib/offline-html";
import { fetchQuestions, type Lesson, type Question } from "@/lib/study";

function lessonsBlob(lessons: Lesson[], questions: Question[], lang: "fr" | "en") {
  return new Blob([buildLessonsOfflineHtml(lessons, questions, lang)], { type: "text/html;charset=utf-8" });
}

export function LessonDownload({ lesson, questions }: { lesson: Lesson; questions: Question[] }) {
  const { lang } = useLang();
  const fr = lang === "fr";
  const download = () => {
    const filename = `bible-en-main-lecon-${lesson.position}-${lang}.html`;
    void deliverFile(new File([lessonsBlob([lesson], questions, lang)], filename, { type: "text/html;charset=utf-8" }), filename);
  };
  return <Button type="button" variant="outline" onClick={download} disabled={questions.length === 0}>
    <Download />{fr ? "Télécharger cette leçon" : "Download this lesson"}
  </Button>;
}

export function AllLessonsDownload({ lessons }: { lessons: Lesson[] }) {
  const { lang } = useLang();
  const fr = lang === "fr";
  const [pending, setPending] = useState(false);
  const [prepared, setPrepared] = useState<{ blob: Blob; lang: "fr" | "en" } | null>(null);
  const filename = `bible-en-main-toutes-les-lecons-${lang}.html`;

  const prepare = async () => {
    setPending(true);
    try {
      const groups = await Promise.all(lessons.map((lesson) => fetchQuestions(lesson.id)));
      setPrepared({ blob: lessonsBlob(lessons, groups.flat(), lang), lang });
    } catch {
      toast.error(fr ? "Les leçons n’ont pas pu être préparées. Vérifiez votre connexion et réessayez." : "The lessons could not be prepared. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  };

  if (prepared?.lang === lang) {
    return <div className="rounded-xl border border-ribbon/30 bg-card p-4">
      <p className="flex items-center gap-2 text-sm font-medium"><FileCheck2 className="size-4 text-ribbon" />{fr ? "Votre fichier hors ligne est prêt." : "Your offline file is ready."}</p>
      <Button type="button" className="mt-3 w-full" onClick={() => void deliverFile(prepared.blob, filename)}><Download />{fr ? "Enregistrer toutes les leçons" : "Save all lessons"}</Button>
      <p className="mt-2 text-xs leading-relaxed text-clay">{fr ? "Ouvrez ensuite le fichier HTML depuis Téléchargements, sans l’application ni internet." : "Then open the HTML file from Downloads, without the app or internet."}</p>
    </div>;
  }

  return <div className="rounded-xl border border-border bg-card p-4">
    <Button type="button" variant="outline" className="w-full" onClick={() => void prepare()} disabled={pending || lessons.length === 0}>
      {pending ? <LoaderCircle className="animate-spin" /> : <Download />}{pending ? (fr ? "Préparation…" : "Preparing…") : (fr ? "Préparer toutes les leçons hors ligne" : "Prepare all lessons for offline use")}
    </Button>
    <p className="mt-2 text-xs leading-relaxed text-clay">{fr ? "Un seul fichier HTML avec les explications et les questions. Une connexion est nécessaire pour le préparer." : "One HTML file with the explanations and questions. A connection is needed to prepare it."}</p>
  </div>;
}
