/**
 * The input students answer with: typed kana, romaji that turns into kana as
 * you type, or tappable suggestions.
 */
import { toKana } from "./checker.js";
import { escapeHtml } from "./dom.js";

export const answerBoxHtml = ({ id }) => `
  <form class="answer-box">
    <label class="sr-only" for="${id}">Your answer in Japanese</label>
    <input id="${id}" lang="ja" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Type an answer" aria-describedby="${id}-hint">
    <button type="submit" class="btn">Check</button>
  </form>
  <p class="answer-hint" id="${id}-hint">English letters turn into Japanese as you type.</p>
  <div class="options"></div>`;

/** @param {(answer: string) => void} onAnswer receives the typed or tapped answer. */
export function wireAnswerBox(root, { onAnswer }) {
  const input = root.querySelector(".answer-box input");

  input.addEventListener("input", (event) => {
    const caretAtEnd = input.selectionStart === input.value.length;
    if (event.isComposing || !caretAtEnd) return;
    const kana = toKana(input.value);
    if (kana !== input.value) input.value = kana;
  });

  root.querySelector(".answer-box").addEventListener("submit", (event) => {
    event.preventDefault();
    input.value = toKana(input.value, { final: true });
    onAnswer(input.value);
  });

  return {
    clear: () => { input.value = ""; },
    set: (text) => { input.value = text; },
    /** Skipped on touch screens, where focusing would throw the keyboard over the lesson. */
    focus: () => window.matchMedia("(pointer: fine)").matches && input.focus({ preventScroll: true }),
    setOptions(options) {
      const box = root.querySelector(".options");
      box.innerHTML = `<span>Or tap one:</span>${options.map((option) => `<button type="button" class="chip"><span lang="ja">${escapeHtml(option.text)}</span><small>${option.romaji}</small></button>`).join("")}`;
      box.querySelectorAll("button").forEach((button, i) => {
        button.addEventListener("click", () => {
          input.value = options[i].text;
          onAnswer(options[i].text);
        });
      });
    },
  };
}
