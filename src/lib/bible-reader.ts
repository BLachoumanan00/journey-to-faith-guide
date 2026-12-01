import { z } from "zod";
import { BOOKS } from "@/data/study/books";
import type { Lang } from "@/lib/i18n";

export const readerTranslation = (lang: Lang) => lang === "fr" ? "FRLSG" : "KJV";

const chapterSchema = z.array(z.object({ verse: z.number().int().positive(), text: z.string().min(1) })).min(1);

export function cleanBibleText(text: string) {
  return text.replace(/<S>.*?<\/S>/gi, "").replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
}

export function adjacentChapter(bookId: string, chapter: number, direction: -1 | 1) {
  const index = BOOKS.findIndex((book) => book.id === bookId);
  const book = BOOKS[index];
  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) return null;
  const next = chapter + direction;
  if (next >= 1 && next <= book.chapters) return { bookId, chapter: next };
  const neighbor = BOOKS[index + direction];
  return neighbor ? { bookId: neighbor.id, chapter: direction === 1 ? 1 : neighbor.chapters } : null;
}

export async function fetchBibleChapter(bookId: string, chapter: number, lang: Lang, signal?: AbortSignal) {
  const index = BOOKS.findIndex((book) => book.id === bookId);
  const book = BOOKS[index];
  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) throw new Error("invalid-chapter");
  const response = await fetch(`https://bolls.life/get-text/${readerTranslation(lang)}/${index + 1}/${chapter}/`, signal ? { signal } : {});
  if (!response.ok) throw new Error("chapter-unavailable");
  return chapterSchema.parse(await response.json()).map((verse) => ({ number: verse.verse, text: cleanBibleText(verse.text) }));
}