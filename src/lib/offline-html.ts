import type { Lang } from "@/lib/i18n";
import {
  lessonExplanation,
  lessonIntro,
  lessonTakeaway,
  lessonTitle,
  questionOptions,
  questionPrompt,
  type Lesson,
  type Question,
} from "@/lib/study";

export function escapeOfflineHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

const offlineStyles = `
  :root { color-scheme: light; --paper:#f3f4f6; --card:#ffffff; --ink:#17253d; --muted:#5b6472; --gold:#a47716; --line:#d6d9de; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--paper); color:var(--ink); font-family:Arial,sans-serif; line-height:1.65; }
  main { width:min(100% - 32px,760px); margin:0 auto; padding:32px 0 56px; }
  h1,h2,h3,p { margin-top:0; }
  h1,h2,h3 { font-family:Georgia,serif; line-height:1.25; }
  h1 { font-size:2rem; margin-bottom:8px; }
  h2 { font-size:1.65rem; }
  a { color:var(--gold); }
  .brand,.eyebrow { color:var(--gold); font-size:.78rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
  .muted { color:var(--muted); }
  .card,.lesson { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:22px; margin:22px 0; }
  .lesson { scroll-margin-top:20px; }
  .toc { columns:2; padding-left:22px; }
  .toc li { break-inside:avoid; margin-bottom:8px; }
  .verse { color:var(--gold); font-weight:700; }
  .bible-verse { font-family:Georgia,serif; font-size:1.15rem; }
  .bible-verse sup { color:var(--gold); font-family:Arial,sans-serif; margin-right:8px; }
  .question { border-top:1px solid var(--line); padding-top:20px; margin-top:24px; }
  .options { display:grid; gap:9px; margin-top:14px; }
  button { width:100%; border:1px solid var(--line); border-radius:9px; background:var(--card); color:var(--ink); padding:12px; text-align:left; font:inherit; cursor:pointer; }
  button.correct { border-color:#337357; background:#edf7f1; }
  button.wrong { border-color:#a9574f; background:#fff3f1; }
  .feedback { min-height:1.5em; margin:10px 0 0; font-size:.9rem; font-weight:700; }
  .takeaway { border-left:3px solid var(--gold); padding-left:16px; }
  @media (max-width:520px) { main { width:min(100% - 24px,760px); padding-top:20px; } .card,.lesson { padding:17px; } .toc { columns:1; } }
`;

function offlineDocument(title: string, lang: Lang, body: string, interactive = false) {
  const script = interactive ? `<script>
document.querySelectorAll('[data-options]').forEach(function (group) {
  group.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-choice]');
    if (!button) return;
    var selected = Number(button.dataset.choice);
    var correct = Number(group.dataset.correct);
    group.querySelectorAll('button').forEach(function (item) { item.classList.remove('correct', 'wrong'); });
    button.classList.add(selected === correct ? 'correct' : 'wrong');
    var feedback = group.parentElement.querySelector('.feedback');
    feedback.textContent = selected === correct ? group.dataset.right : group.dataset.wrong;
  });
});
</script>` : "";
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeOfflineHtml(title)}</title>
<style>${offlineStyles}</style>
</head>
<body><main>${body}</main>${script}</body>
</html>`;
}

function paragraphs(value: string) {
  return value.split(/\n+/).filter(Boolean).map((paragraph) => `<p>${escapeOfflineHtml(paragraph)}</p>`).join("");
}

function lessonSection(lesson: Lesson, questions: Question[], lang: Lang) {
  const title = `${lang === "fr" ? "Leçon" : "Lesson"} ${lesson.position} — ${lessonTitle(lesson, lang)}`;
  const takeaway = lessonTakeaway(lesson, lang);
  return `<section class="lesson" id="lesson-${lesson.position}">
<p class="eyebrow">${lang === "fr" ? "Leçon" : "Lesson"} ${lesson.position}</p>
<h2>${escapeOfflineHtml(lessonTitle(lesson, lang))}</h2>
${paragraphs(lessonIntro(lesson, lang))}
<h3>${lang === "fr" ? "Explication complète" : "Full explanation"}</h3>
${paragraphs(lessonExplanation(lesson, lang))}
${takeaway ? `<div class="takeaway"><strong>${lang === "fr" ? "À retenir" : "Takeaway"}</strong>${paragraphs(takeaway)}</div>` : ""}
${questions.sort((a, b) => a.position - b.position).map((question, index) => {
    const options = questionOptions(question, lang);
    return `<article class="question">
<h3>${index + 1}. ${escapeOfflineHtml(questionPrompt(question, lang))}</h3>
${question.verse_ref ? `<p class="verse">${escapeOfflineHtml(question.verse_ref)}</p>` : ""}
<div class="options" data-options data-correct="${question.correct_index ?? -1}" data-right="${lang === "fr" ? "Bonne réponse." : "Correct answer."}" data-wrong="${lang === "fr" ? "Essayez encore." : "Try again."}">
${options.map((option, optionIndex) => `<button type="button" data-choice="${optionIndex}">${String.fromCharCode(65 + optionIndex)}. ${escapeOfflineHtml(option)}</button>`).join("")}
</div><p class="feedback" aria-live="polite"></p>
</article>`;
  }).join("")}
</section>`;
}

export function buildLessonsOfflineHtml(lessons: Lesson[], questions: Question[], lang: Lang) {
  const ordered = [...lessons].sort((a, b) => a.position - b.position);
  const title = lang === "fr" ? "Bible en Main — Leçons hors ligne" : "Bible en Main — Offline lessons";
  const toc = ordered.length > 1 ? `<nav class="card" aria-label="${lang === "fr" ? "Sommaire" : "Contents"}"><h2>${lang === "fr" ? "Sommaire" : "Contents"}</h2><ol class="toc">${ordered.map((lesson) => `<li><a href="#lesson-${lesson.position}">${escapeOfflineHtml(lessonTitle(lesson, lang))}</a></li>`).join("")}</ol></nav>` : "";
  const body = `<p class="brand">Bible en Main</p><h1>${ordered.length === 1 ? escapeOfflineHtml(lessonTitle(ordered[0]!, lang)) : title}</h1>
<p class="muted">${lang === "fr" ? "Fichier autonome : aucune connexion ni application n’est nécessaire. Les réponses restent sur cet appareil et ne sont pas synchronisées." : "Self-contained file: no connection or app is needed. Answers stay on this device and are not synced."}</p>
${toc}${ordered.map((lesson) => lessonSection(lesson, questions.filter((question) => question.lesson_id === lesson.id), lang)).join("")}`;
  return offlineDocument(title, lang, body, true);
}

export function buildBibleOfflineHtml(input: {
  bookName: string;
  chapter: number;
  verses: { number: number; text: string }[];
  lang: Lang;
}) {
  const translation = input.lang === "fr" ? "Louis Segond 1910" : "King James Version";
  const title = `${input.bookName} ${input.chapter} — ${translation}`;
  const body = `<p class="brand">Bible en Main</p><h1>${escapeOfflineHtml(input.bookName)} ${input.chapter}</h1>
<p class="muted">${translation} · ${input.lang === "fr" ? "Texte : Bolls Bible. Fichier autonome, lisible hors ligne." : "Text: Bolls Bible. Self-contained file, readable offline."}</p>
<section class="card">${input.verses.map((verse) => `<p class="bible-verse"><sup>${verse.number}</sup>${escapeOfflineHtml(verse.text)}</p>`).join("")}</section>`;
  return offlineDocument(title, input.lang, body);
}
