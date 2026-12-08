import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Download, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BOOKS } from "@/data/study/books";
import { adjacentChapter, fetchBibleChapter, readerTranslation } from "@/lib/bible-reader";
import { deliverFile } from "@/lib/download";
import { buildBibleOfflineHtml } from "@/lib/offline-html";
import { useLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/_authenticated/bible")({
  head: () => pageMeta("Bible — Bible en Main", "Read all 66 Bible books in Louis Segond 1910 in French or the King James Version in English."),
  component: BiblePage,
});

function BiblePage() {
  const { lang, t } = useLang();
  const [selection, setSelection] = useState({ bookId: "genesis", chapter: 1 });
  const book = BOOKS.find((item) => item.id === selection.bookId);
  const chapter = useQuery({
    queryKey: ["bible-chapter", selection.bookId, selection.chapter, readerTranslation(lang)],
    queryFn: ({ signal }) => fetchBibleChapter(selection.bookId, selection.chapter, lang, signal),
    staleTime: Infinity,
    retry: 1,
  });
  if (!book) return null;
  const previous = adjacentChapter(book.id, selection.chapter, -1);
  const next = adjacentChapter(book.id, selection.chapter, 1);
  const move = (target: typeof previous) => {
    if (!target) return;
    setSelection(target);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const downloadChapter = () => {
    if (!chapter.data) return;
    const filename = `bible-en-main-${book.id}-${selection.chapter}-${lang}.html`;
    const html = buildBibleOfflineHtml({ bookName: book.name[lang], chapter: selection.chapter, verses: chapter.data, lang });
    void deliverFile(new Blob([html], { type: "text/html;charset=utf-8" }), filename);
  };
  const navigation = (
    <div className="flex items-center justify-between gap-3">
      <Button variant="outline" size="icon" aria-label={lang === "fr" ? "Chapitre précédent" : "Previous chapter"} title={lang === "fr" ? "Chapitre précédent" : "Previous chapter"} disabled={!previous} onClick={() => move(previous)}><ChevronLeft /></Button>
      <span className="text-sm text-clay">{selection.chapter} / {book.chapters}</span>
      <Button variant="outline" size="icon" aria-label={lang === "fr" ? "Chapitre suivant" : "Next chapter"} title={lang === "fr" ? "Chapitre suivant" : "Next chapter"} disabled={!next} onClick={() => move(next)}><ChevronRight /></Button>
    </div>
  );

  return (
    <AppShell>
      <div className="flex items-center gap-3 border-b border-border pb-5">
        <BookOpen className="size-8 shrink-0 text-ribbon" aria-hidden="true" />
        <div><h2 className="font-serif text-3xl">Bible</h2><p className="mt-1 text-sm text-ribbon">{lang === "fr" ? "Louis Segond 1910" : "King James Version"}</p></div>
      </div>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
        <div className="min-w-0"><label id="bible-book-label" className="mb-2 block text-xs text-clay">{lang === "fr" ? "Livre" : "Book"}</label>
          <Select value={book.id} onValueChange={(bookId) => setSelection({ bookId, chapter: 1 })}>
            <SelectTrigger aria-labelledby="bible-book-label" className="h-11 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>{(["ot", "nt"] as const).map((testament) => <SelectGroup key={testament}>
              <SelectLabel>{testament === "ot" ? (lang === "fr" ? "Ancien Testament" : "Old Testament") : (lang === "fr" ? "Nouveau Testament" : "New Testament")}</SelectLabel>
              {BOOKS.filter((item) => item.testament === testament).map((item) => <SelectItem key={item.id} value={item.id}>{item.name[lang]}</SelectItem>)}
            </SelectGroup>)}</SelectContent>
          </Select>
        </div>
        <div><label id="bible-chapter-label" className="mb-2 block text-xs text-clay">{lang === "fr" ? "Chapitre" : "Chapter"}</label>
          <Select value={String(selection.chapter)} onValueChange={(value) => setSelection({ bookId: book.id, chapter: Number(value) })}>
            <SelectTrigger aria-labelledby="bible-chapter-label" className="h-11 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent>{Array.from({ length: book.chapters }, (_, index) => <SelectItem key={index + 1} value={String(index + 1)}>{index + 1}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-4">{navigation}</div>
      <Button type="button" variant="outline" className="mt-4 w-full" onClick={downloadChapter} disabled={!chapter.data || chapter.isFetching}>
        <Download />{lang === "fr" ? "Télécharger ce chapitre hors ligne" : "Download this chapter for offline use"}
      </Button>
      <p className="mt-2 text-center text-xs text-clay">{lang === "fr" ? "Le fichier HTML s’ouvre sans application ni connexion." : "The HTML file opens without the app or a connection."}</p>
      <article className="mt-7 min-h-64" aria-busy={chapter.isFetching}>
        <h3 className="mb-6 font-serif text-2xl text-ribbon">{book.name[lang]} {selection.chapter}</h3>
        {chapter.isPending ? <p role="status" className="text-clay">{t("loading")}</p> : chapter.isError ? <div role="alert" className="space-y-4">
          <p className="text-sm text-clay">{lang === "fr" ? "Ce chapitre n’a pas pu être chargé. Vérifiez votre connexion et réessayez." : "This chapter could not be loaded. Check your connection and try again."}</p>
          <Button variant="outline" disabled={chapter.isFetching} onClick={() => void chapter.refetch()}><RefreshCw />{lang === "fr" ? "Réessayer" : "Try again"}</Button>
        </div> : <div className="space-y-4">{chapter.data.map((verse) => <p key={verse.number} className="font-serif text-xl leading-relaxed"><sup className="mr-2 font-sans text-xs text-ribbon">{verse.number}</sup>{verse.text}</p>)}</div>}
      </article>
      <div className="mt-8 border-t border-border pt-5">{navigation}</div>
      <p className="mt-5 text-xs text-clay">{lang === "fr" ? "Louis Segond 1910 · Texte : Bolls Bible" : "King James Version · Text: Bolls Bible"}</p>
    </AppShell>
  );
}