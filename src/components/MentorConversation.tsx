import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Send, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/lib/i18n";
import { messageBody } from "@/lib/mentor-rules";

export function MentorConversation({ userId, studentId, lessonId = null }: { userId: string; studentId: string; lessonId?: string | null }) {
  const { lang, t } = useLang();
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const [limit, setLimit] = useState(50);
  const key = ["conversation", userId, studentId, lessonId, limit];
  const messages = useQuery({
    queryKey: key,
    refetchInterval: 5000,
    queryFn: async () => {
      let request = supabase.from("lesson_messages").select("id, author_id, body, created_at")
        .eq("seeker_id", studentId).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(limit);
      request = lessonId ? request.eq("lesson_id", lessonId) : request.is("lesson_id", null);
      const { data, error } = await request;
      if (error) throw error;
      return data ?? [];
    },
  });
  const names = useQuery({
    queryKey: ["conversation-names", userId, studentId],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, display_name");
      if (error) throw error;
      return data ?? [];
    },
  });
  const send = useMutation({
    mutationFn: async (body: string) => {
      const { error } = await supabase.from("lesson_messages").insert({
        seeker_id: studentId, author_id: userId, lesson_id: lessonId, body: messageBody(body),
      });
      if (error) throw error;
    },
    onSuccess: (_data, sent) => {
      setDraft((current) => current === sent ? "" : current);
      void qc.invalidateQueries({ queryKey: ["conversation", userId, studentId] });
    },
  });
  return <section className="mt-8 border-t border-border pt-6">
    <div className="flex items-center justify-between gap-2"><h3 className="font-serif text-xl">{t("mentorNotes")}</h3>
      <Button variant="ghost" size="icon" aria-label={lang === "fr" ? "Actualiser les échanges" : "Refresh conversation"} title={lang === "fr" ? "Actualiser les échanges" : "Refresh conversation"} onClick={() => void messages.refetch()}><RefreshCw /></Button>
    </div>
    {messages.isPending ? <p className="mt-3 text-clay">{t("loading")}</p> : messages.isError ? <p role="alert" className="mt-3 text-sm text-clay">{lang === "fr" ? "Les échanges sont indisponibles. Réessayez." : "Conversation unavailable. Try again."}</p> : <>
      {messages.data.length >= limit && <Button variant="ghost" className="mt-3" onClick={() => setLimit((count) => count + 50)}>{lang === "fr" ? "Messages plus anciens" : "Older messages"}</Button>}
      <ol aria-live="polite" className="mt-4 max-h-96 space-y-4 overflow-y-auto">
        {messages.data.length === 0 && <li className="text-sm text-clay">{lang === "fr" ? "Aucun échange pour le moment." : "No messages yet."}</li>}
        {[...messages.data].reverse().map((message) => <li key={message.id} className={message.author_id === userId ? "border-l-2 border-ribbon pl-3" : "border-l-2 border-border pl-3"}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-clay"><span>{message.author_id === userId ? (lang === "fr" ? "Vous" : "You") : names.data?.find((name) => name.id === message.author_id)?.display_name ?? (lang === "fr" ? "Mentor" : "Mentor")}</span>
            <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time></div>
          <p className="mt-1 whitespace-pre-wrap break-words text-base leading-relaxed">{message.body}</p>
        </li>)}
      </ol>
    </>}
    <form className="mt-5" onSubmit={(event) => { event.preventDefault(); if (draft.trim() && !send.isPending) send.mutate(draft); }}>
      <label className="mb-2 block text-sm" htmlFor={`message-${studentId}-${lessonId ?? "general"}`}>{lang === "fr" ? "Votre message" : "Your message"}</label>
      <textarea id={`message-${studentId}-${lessonId ?? "general"}`} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={4000} rows={3} className="w-full resize-none rounded-lg border border-border bg-card px-3 py-3 text-base outline-none focus:ring-2 focus:ring-ring/30" />
      {send.isError && <p role="alert" className="mt-2 text-sm text-clay">{lang === "fr" ? "Message non envoyé. Votre texte est conservé ; réessayez." : "Message not sent. Your text is preserved; try again."}</p>}
      <Button type="submit" className="mt-3" disabled={!draft.trim() || send.isPending}><Send />{send.isPending ? t("loading") : t("send")}</Button>
    </form>
  </section>;
}