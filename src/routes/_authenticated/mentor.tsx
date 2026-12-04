import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { BookOpen, UserMinus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MentorConversation } from "@/components/MentorConversation";
import { pageMeta } from "@/lib/page-meta";
import { fetchLessons, lessonTitle, statusOf } from "@/lib/study";
import { canUnlink } from "@/lib/mentor-rules";
import { useLang } from "@/lib/i18n";
import { useProfile, useSessionUser } from "@/hooks/useSession";
import { useMentorLinks } from "@/hooks/useMentorLinks";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/mentor")({
  head: () => pageMeta("Mon mentor — Bible en Main", "Vos échanges et votre accompagnement personnel dans Bible en Main."),
  component: MentorPage,
});

function UnlinkControl({ name, pending, onConfirm }: { name: string; pending: boolean; onConfirm: () => void }) {
  const { lang } = useLang();
  const fr = lang === "fr";
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" size="sm"><UserMinus />{fr ? "Délier" : "Unlink"}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{fr ? `Délier ${name} ?` : `Unlink ${name}?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {fr
              ? "L’accès aux leçons, aux réponses et à la conversation partagée sera retiré. Vous pourrez recréer le lien plus tard."
              : "Access to lessons, answers and the shared conversation will be removed. You can link again later."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{fr ? "Annuler" : "Cancel"}</AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={onConfirm}>{pending ? (fr ? "Déliage…" : "Unlinking…") : (fr ? "Confirmer le déliage" : "Confirm unlink")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function MentorPage() {
  const { lang, t } = useLang();
  const fr = lang === "fr";
  const { user } = useSessionUser();
  const profile = useProfile(user?.id);
  const links = useMentorLinks(user?.id);
  const qc = useQueryClient();
  const [code, setCode] = useState("");
  const asMentor = (links.data ?? []).filter((link) => link.mentor_id === user?.id);
  const asSeeker = (links.data ?? []).filter((link) => link.seeker_id === user?.id);
  const ids = [...new Set([...asMentor.map((link) => link.seeker_id), ...asSeeker.map((link) => link.mentor_id)])];
  const people = useQuery({
    queryKey: ["mentor-people", user?.id, ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, display_name").in("id", ids);
      if (error) throw error;
      return data ?? [];
    },
  });
  const lessons = useQuery({ queryKey: ["lessons"], queryFn: fetchLessons });
  const studentIds = asMentor.map((link) => link.seeker_id);
  const progress = useQuery({
    queryKey: ["mentor-progress", user?.id, studentIds.join(",")],
    enabled: studentIds.length > 0,
    refetchInterval: 5000,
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
      setCode("");
      toast.success(fr ? "Étudiant(e) lié(e)." : "Student linked.");
      void qc.invalidateQueries({ queryKey: ["links", user?.id] });
    },
    onError: () => toast.error(fr ? "Impossible de lier cet élève. Vérifiez le code et vos consentements." : "Could not link this student. Check the code and your consent settings."),
  });
  const unlink = useMutation({
    mutationFn: async (connectionId: string) => {
      const { error } = await supabase.from("mentor_links").delete().eq("id", connectionId);
      if (error) throw error;
    },
    onSuccess: async () => {
      toast.success(fr ? "Le lien a été supprimé." : "The connection was removed.");
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["links", user?.id] }),
        qc.invalidateQueries({ queryKey: ["mentor-progress"] }),
        qc.invalidateQueries({ queryKey: ["mentor-people"] }),
      ]);
    },
    onError: () => toast.error(fr ? "Impossible de supprimer ce lien pour le moment." : "Could not remove this connection right now."),
  });
  const nameOf = (id: string) => people.data?.find((person) => person.id === id)?.display_name ?? (fr ? "Ami(e)" : "Friend");

  return (
    <AppShell>
      <h2 className="font-serif text-3xl">{t("mentor")}</h2>
      <section className="mt-6 border-b border-border pb-6">
        <span className="eyebrow">{t("inviteCode")}</span>
        <p className="mt-2 font-serif text-3xl">{profile.data?.invite_code ?? "······"}</p>
      </section>
      <form className="mt-6" onSubmit={(event) => { event.preventDefault(); if (code.trim().length >= 4 && !link.isPending) link.mutate(); }}>
        <label htmlFor="student-code" className="text-sm">{t("linkSeeker")}</label>
        <div className="mt-3 flex gap-2">
          <input id="student-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={12} className="min-w-0 flex-1 rounded-lg border border-border bg-card px-3 py-2.5 text-base outline-none focus:ring-2 focus:ring-ring/30" />
          <Button type="submit" disabled={code.trim().length < 4 || link.isPending}>{link.isPending ? t("loading") : t("link")}</Button>
        </div>
      </form>
      {links.isPending && <p className="mt-6 text-clay">{t("loading")}</p>}
      {links.isError && <p role="alert" className="mt-6 text-clay">{fr ? "Le suivi est indisponible pour le moment." : "Mentor connections are currently unavailable."}</p>}
      {asMentor.length > 0 && (
        <section className="mt-8 border-t border-border pt-6">
          <h3 className="font-serif text-2xl">{t("seekers")}</h3>
          {asMentor.map((connection) => (
            <section key={connection.id} className="mt-6 border-t border-border pt-5">
              <div className="flex items-center justify-between gap-3">
                <h4 className="min-w-0 font-serif text-xl text-ribbon">{nameOf(connection.seeker_id)}</h4>
                {user && canUnlink(connection, user.id) && <UnlinkControl name={nameOf(connection.seeker_id)} pending={unlink.isPending} onConfirm={() => unlink.mutate(connection.id)} />}
              </div>
              {progress.isError && <p role="alert" className="mt-3 text-sm text-clay">{fr ? "Progression indisponible." : "Progress unavailable."}</p>}
              <ul className="mt-4 space-y-2">
                {(lessons.data ?? []).map((lesson) => {
                  const status = statusOf((progress.data ?? []).filter((row) => row.user_id === connection.seeker_id), lesson.id);
                  return (
                    <li key={lesson.id}>
                      <Link to="/mentor/eleves/$studentId/lecons/$position" params={{ studentId: connection.seeker_id, position: String(lesson.position) }} className="flex items-start gap-3 rounded-lg border border-border px-3 py-3 hover:bg-sand/40">
                        <BookOpen className="mt-1 size-4 shrink-0 text-ribbon" />
                        <span className="min-w-0 flex-1"><span className="block text-sm">{lesson.position}. {lessonTitle(lesson, lang)}</span><span className="text-xs text-clay">{status === "completed" ? t("completed") : status === "in_progress" ? t("inProgress") : t("notStarted")}</span></span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {user && <MentorConversation key={connection.seeker_id} userId={user.id} studentId={connection.seeker_id} />}
            </section>
          ))}
        </section>
      )}
      {asSeeker.length > 0 && user && (
        <section className="mt-8 border-t border-border pt-6">
          <h3 className="font-serif text-2xl">{fr ? "Mon accompagnement" : "My mentoring"}</h3>
          {asSeeker.map((connection) => (
            <div key={connection.id} className="mt-4 flex items-center justify-between gap-3">
              <p className="min-w-0 text-sm font-medium text-ribbon">{nameOf(connection.mentor_id)}</p>
              {canUnlink(connection, user.id) && <UnlinkControl name={nameOf(connection.mentor_id)} pending={unlink.isPending} onConfirm={() => unlink.mutate(connection.id)} />}
            </div>
          ))}
          <MentorConversation userId={user.id} studentId={user.id} />
        </section>
      )}
      {!links.isPending && !links.isError && asSeeker.length === 0 && asMentor.length === 0 && <p className="mt-6 text-sm text-clay">{t("noMentor")}</p>}
    </AppShell>
  );
}
