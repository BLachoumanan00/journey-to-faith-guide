import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/AppShell";
import { LessonExplanation } from "@/components/LessonExplanation";
import { MentorConversation } from "@/components/MentorConversation";
import { VerseChip } from "@/components/VerseChip";
import { useMentorLinks } from "@/hooks/useMentorLinks";
import { useSessionUser } from "@/hooks/useSession";
import { isLinkedMentor } from "@/lib/mentor-rules";
import { useLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/page-meta";
import { fetchAnswers, fetchLessons, fetchProgress, fetchQuestions, lessonIntro, lessonTitle, questionPrompt, statusOf } from "@/lib/study";

export const Route = createFileRoute("/_authenticated/mentor_/eleves/$studentId/lecons/$position")({
  head: ({ params }) => pageMeta(`Suivi de la leçon ${params.position} — Bible en Main`, "Lecture privée de la leçon, des réponses et des échanges d’un élève accompagné."),
  component: StudentLessonPage,
});

function StudentLessonPage() {
  const { studentId, position } = Route.useParams();
  const { user } = useSessionUser();
  const { lang, t } = useLang();
  const links = useMentorLinks(user?.id);
  const allowed = Boolean(user && isLinkedMentor(links.data ?? [], user.id, studentId));
  const lessons = useQuery({ queryKey: ["lessons"], queryFn: fetchLessons });
  const lesson = lessons.data?.find((item) => item.position === Number(position));
  const questions = useQuery({ queryKey: ["questions", lesson?.id], enabled: Boolean(allowed && lesson), queryFn: () => {
    if (!lesson) throw new Error("Lesson unavailable"); return fetchQuestions(lesson.id);
  } });
  const answers = useQuery({ queryKey: ["mentor-answers", user?.id, studentId, lesson?.id], enabled: Boolean(allowed && lesson), refetchInterval: 5000, queryFn: () => {
    if (!lesson) throw new Error("Lesson unavailable"); return fetchAnswers(studentId, lesson.id);
  } });
  const progress = useQuery({ queryKey: ["mentor-student-progress", user?.id, studentId], enabled: allowed, refetchInterval: 5000, queryFn: () => fetchProgress(studentId) });

  return <AppShell>
    <Link to="/mentor" className="text-sm text-ribbon">← {t("mentor")}</Link>
    {links.isPending || lessons.isPending ? <p className="mt-6 text-clay">{t("loading")}</p> : !allowed ? <p role="alert" className="mt-6 text-clay">{lang === "fr" ? "Accès réservé au mentor lié à cet élève." : "Only this student's linked mentor can access this page."}</p> : !lesson ? <p className="mt-6 text-clay">{lang === "fr" ? "Leçon introuvable." : "Lesson not found."}</p> : <>
      <p className="mt-6 text-sm text-ribbon">{lang === "fr" ? "Suivi de l’élève · Lecture seule" : "Student review · Read only"}</p>
      <h2 className="mt-2 font-serif text-3xl">{lesson.position}. {lessonTitle(lesson, lang)}</h2>
      <p className="mt-3 text-clay">{statusOf(progress.data ?? [], lesson.id) === "completed" ? t("completed") : statusOf(progress.data ?? [], lesson.id) === "in_progress" ? t("inProgress") : t("notStarted")}</p>
      <p className="mt-4 leading-relaxed text-clay">{lessonIntro(lesson, lang)}</p>
      <LessonExplanation lesson={lesson} />
      <h3 className="mt-8 font-serif text-2xl">{lang === "fr" ? "Réponses de l’élève" : "Student answers"}</h3>
      {(answers.isError || questions.isError || progress.isError) && <p role="alert" className="mt-4 text-clay">{lang === "fr" ? "Le suivi n’a pas pu être chargé." : "Student review could not be loaded."}</p>}
      {(answers.isPending || questions.isPending) && <p className="mt-4 text-clay">{t("loading")}</p>}
      {(questions.data ?? []).map((question) => {
        const answer = answers.data?.find((item) => item.question_id === question.id);
        return <section key={question.id} className="mt-6 border-t border-border pt-5">
          <h4 className="font-serif text-xl">{question.position}. {questionPrompt(question, lang)}</h4>
          {question.verse_ref && <div className="mt-3"><VerseChip reference={question.verse_ref} /></div>}
          <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed">{answer?.answer_text ?? (lang === "fr" ? "Pas encore de réponse." : "Not answered yet.")}</p>
        </section>;
      })}
      {user && <MentorConversation key={`${studentId}-${lesson.id}`} userId={user.id} studentId={studentId} lessonId={lesson.id} />}
    </>}
  </AppShell>;
}
