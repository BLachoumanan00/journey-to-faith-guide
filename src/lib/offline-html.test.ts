import { describe, expect, it } from "vitest";
import { buildBibleOfflineHtml, buildLessonsOfflineHtml, escapeOfflineHtml } from "./offline-html";
import type { Lesson, Question } from "./study";

const lesson: Lesson = {
  id: "lesson-1", position: 1, title_fr: "La Parole", title_en: "The Word",
  intro_fr: "Introduction française", intro_en: "English introduction",
  takeaway_fr: "À retenir", takeaway_en: "Takeaway",
  explanation_fr: "Explication complète et autonome.", explanation_en: "Complete standalone explanation.",
};
const question: Question = {
  id: "question-1", lesson_id: "lesson-1", position: 1, verse_ref: "Jean 3:16",
  prompt_fr: "Que fait Dieu ?", prompt_en: "What does God do?",
  options_fr: ["Il aime", "Il abandonne"], options_en: ["He loves", "He abandons"], correct_index: 0,
};

describe("offline HTML files", () => {
  it("contains the complete lesson and its questions without external assets", () => {
    const html = buildLessonsOfflineHtml([lesson], [question], "fr");
    expect(html).toContain("Explication complète et autonome.");
    expect(html).toContain("Il aime");
    expect(html).toContain('data-correct="0"');
    expect(html).not.toContain("<script src=");
    expect(html).not.toContain("<link rel=\"stylesheet\"");
  });

  it("contains the loaded Bible verses and escapes markup as text", () => {
    const html = buildBibleOfflineHtml({ bookName: "Jean", chapter: 3, lang: "fr", verses: [{ number: 16, text: "Dieu <aime> & sauve" }] });
    expect(html).toContain("Louis Segond 1910");
    expect(html).toContain("Dieu &lt;aime&gt; &amp; sauve");
    expect(html).not.toContain("Dieu <aime>");
  });

  it("escapes unsafe lesson text", () => {
    expect(escapeOfflineHtml('<img src=x onerror="bad">')).toBe("&lt;img src=x onerror=&quot;bad&quot;&gt;");
  });
});
