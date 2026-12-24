/** Makes the words of a story line tappable, and shows what each one means. */
import { escapeHtml } from "./dom.js";
import { toPhrases } from "./story-words.js";

const PLACE_CLASS = { に: "p p-ni", で: "p p-de" };
const SCREEN_MARGIN = 16;
const GAP = 14;

const partHtml = ({ word, index, text }) =>
  word
    ? `<button type="button" class="word ${PLACE_CLASS[word.text] ?? ""}" data-word="${index}" aria-expanded="false">${word.text}</button>`
    : escapeHtml(text);

export const wordsHtml = (line, words) =>
  toPhrases(line, words).map((phrase) => `<span class="keep">${phrase.map(partHtml).join("")}</span>`).join(" ");

const cardHtml = ({ text, romaji, meaning, note }) => `
  <p class="word-head"><b lang="ja">${text}</b> <span>${romaji}</span></p>
  <p class="word-meaning">${meaning}</p>
  ${note ? `<p class="word-note">${note}</p>` : ""}`;

/**
 * @param {HTMLElement} line the element holding the tappable words
 * @param {HTMLElement} card where the meaning is shown
 * @param {{ getWords: () => object[], onOpen: () => void }} options
 */
export function wireWords(line, card, { getWords, onOpen }) {
  let openButton = null;

  function close() {
    openButton?.setAttribute("aria-expanded", "false");
    openButton = null;
    card.hidden = true;
  }

  /** Above the whole line, so the sentence stays readable. */
  function place(button) {
    const box = button.getBoundingClientRect();
    const furthestLeft = window.innerWidth - card.offsetWidth - SCREEN_MARGIN;
    const centred = box.left + box.width / 2 - card.offsetWidth / 2;
    card.style.left = `${Math.max(SCREEN_MARGIN, Math.min(centred, furthestLeft))}px`;
    card.style.top = `${Math.max(SCREEN_MARGIN, line.getBoundingClientRect().top - card.offsetHeight - GAP)}px`;
  }

  function open(button) {
    close();
    onOpen();
    openButton = button;
    button.setAttribute("aria-expanded", "true");
    card.innerHTML = cardHtml(getWords()[Number(button.dataset.word)]);
    card.hidden = false;
    place(button);
  }

  const onClick = (event) => {
    const button = event.target.closest("[data-word]");
    if (button && line.contains(button)) {
      if (button === openButton) close();
      else open(button);
    } else if (!card.contains(event.target)) {
      close();
    }
  };
  const onKey = (event) => {
    if (event.key === "Escape") close();
  };
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", close);

  return {
    close,
    destroy: () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
    },
  };
}
