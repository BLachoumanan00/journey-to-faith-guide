import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { BookOpen } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { MentorConversation } from "@/components/MentorConversation";
import { pageMeta } from "@/lib/page-meta";
import { fetchLessons, lessonTitle, statusOf } from "@/lib/study";
import { useLang } from "@/lib/i18n";
import { useProfile, useSessionUser } from "@/hooks/useSession";
import { useMentorLinks } from "@/hooks/useMentorLinks";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/mentor")({
  head: () => pageMeta("Mon mentor — Bible en Main", "Vos échanges et votre accompagnement personnel dans Bible en Main."),
  component: MentorPage,
});

function MentorPage() {
  const { lang, t } = useLang();
  const { user } = useSessionUser();
  const profile = useProfile(user?.id);
  const links = useMentorLinks(user?.id);
  const qc = useQueryClient();
  const [code, setCode] = useState("");
  const asMentor = (links.data ?? []).filter((link) => link.mentor_id === user?.id);
  const asSeeker = (links.data ?? []).filter((link) => link.seeker_id === user?.id);
  const ids = [...new Set([...asMentor.map((link) => link.seeker_id), ...asSeeker.map((link) => link.mentor_id)])];
  const people = useQuery({
    queryKey: ["mentor-people", user?.id, ids.join(",")], enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, display_name").in("id", ids);
      if (error) throw error;
      return data ?? [];
    },
  });
  const lessons = useQuery({ queryKey: ["lessons"], queryFn: fetchLessons });
  const studentIds = asMentor.map((link) => link.seeker_id);
  const progress = useQuery({
    queryKey: ["mentor-progress", user?.id, studentIds.join(",")], enabled: studentIds.length > 0, refetchInterval: 5000,
    queryFn: async () => {
      const { data, error } = await supabase.from("progress").select("id, user_id, lesson_id, status, completed_at").in("user_id", studentIds);
      if (error) throw error;
      return data ?? [];
    },
  });
  const link = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("link_seeker_by_code", { _code: code.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      setCode(""); toast.success(lang === "fr" ? "Étudiant(e) lié(e)." : "Student linked.");
      void qc.invalidateQueries({ queryKey: ["links", user?.id] });
    },
    onError: () => toast.error(lang === "fr" ? "Impossible de lier cet élève. Vérifiez le code et vos consentements." : "Could not link this student. Check the code and your consent settings."),
  });
  const nameOf = (id: string) => people.data?.find((person) => person.id === id)?.display_name ?? (lang === "fr" ? "Ami(e)" : "Friend");

  return <AppShell>
    <h2 className="font-serif text-3xl">{t("mentor")}</h2>
    <section className="mt-6 border-b border-border pb-6">
      <span className="eyebrow">{t("inviteCode")}</span>
      <p className="mt-2 font-serif text-3xl">{profile.data?.invite_code ?? "······"}</p>
    </section>
    <form className="mt-6" onSubmit={(event) => { event.preventDefault(); if (code.trim().length >= 4 && !link.isPending) link.mutate(); }}>
      <label htmlFor="student-code" className="text-sm">{t("linkSeeker")}</label>
      <div className="mt-3 flex gap-2"><input id="student-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={12} className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-ring/30" />
        <Button type="submit" disabled={code.trim().length < 4 || link.isPending}>{link.isPending ? t("loading") : t("link")}</Button></div>
    </form>
    {links.isPending && <p className="mt-6 text-clay">{t("loading")}</p>}
    {links.isError && <p role="alert" className="mt-6 text-clay">{lang === "fr" ? "Le suivi est indisponible pour le moment." : "Mentor connections are currently unavailable."}</p>}
    {asMentor.length > 0 && <section className="mt-8 border-t border-border pt-6">
      <h3 className="font-serif text-2xl">{t("seekers")}</h3>
      {asMentor.map((connection) => <section key={connection.id} className="mt-6 border-t border-border pt-5">
        <h4 className="font-serif text-xl text-ribbon">{nameOf(connection.seeker_id)}</h4>
        {progress.isError && <p role="alert" className="mt-3 text-sm text-clay">{lang === "fr" ? "Progression indisponible." : "Progress unavailable."}</p>}
        <ul className="mt-4 space-y-2">{(lessons.data ?? []).map((lesson) => {
          const status = statusOf((progress.data ?? []).filter((row) => row.user_id === connection.seeker_id), lesson.id);
          return <li key={lesson.id}><Link to="/mentor/eleves/$studentId/lecons/$position" params={{ studentId: connection.seeker_id, position: String(lesson.position) }} className="flex items-start gap-3 rounded-lg border border-border px-3 py-3 hover:bg-sand/40">
            <BookOpen className="mt-1 size-4 shrink-0 text-ribbon" /><span className="min-w-0 flex-1"><span className="block text-sm">{lesson.position}. {lessonTitle(lesson, lang)}</span><span className="text-xs text-clay">{status === "completed" ? t("completed") : status === "in_progress" ? t("inProgress") : t("notStarted")}</span></span>
          </Link></li>;
        })}</ul>
        {user && <MentorConversation key={connection.seeker_id} userId={user.id} studentId={connection.seeker_id} />}
      </section>)}
    </section>}
    {asSeeker.length > 0 && user && <section className="mt-8 border-t border-border pt-6"><p className="text-sm text-ribbon">{asSeeker.map((connection) => nameOf(connection.mentor_id)).join(", ")}</p><MentorConversation userId={user.id} studentId={user.id} /></section>}
    {!links.isPending && !links.isError && asSeeker.length === 0 && asMentor.length === 0 && <p className="mt-6 text-sm text-clay">{t("noMentor")}</p>}
  </AppShell>;
}
