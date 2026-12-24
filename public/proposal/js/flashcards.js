/** The flashcard deck: its own screen, separate from the lesson. */
import { buildDeck } from "./deck.js";
import { roomPicture } from "./world.js";
import { play, preload, stop } from "./audio.js";
import { sayButton, wireVoices, withParticles } from "./dom.js";
import { GRADES, reviewDays } from "./srs.js";

const HORIZON_DAYS = 30;
const SWIPE_PX = 110;
const TILT_PER_PX = 0.05;
const THROW_MS = 260;
const KEY_GRADES = { 1: "forgot", 2: "hard", 3: "got" };

const wordCard = (word, isMissed) => ({
  key: word.kana,
  voice: `word-${word.room}`,
  room: word.room,
  isMissed,
  front: word.en,
  prompt: "Say it in Japanese, then tap to check.",
  back: `<span lang="ja">${word.kana}</span>`,
  sub: [word.romaji, word.kanji === word.kana ? "" : `<span lang="ja">${word.kanji}</span>`, word.en].filter(Boolean).join(" · "),
  hint: word.hint,
  hiddenName: word.en,
  name: `<span lang="ja">${word.kana}</span>`,
});

const sentenceCard = (sentence, isMissed) => ({
  key: sentence.voice,
  voice: sentence.voice,
  room: sentence.scene.room,
  isMissed,
  isSentence: true,
  front: `${sentence.en}<span class="face-gap" lang="ja">${sentence.before}<i>？</i> ${sentence.after}</span>`,
  prompt: "Is it に (ni) or で (de)? Decide, then tap.",
  back: `<span lang="ja">${withParticles(`${sentence.before}[${sentence.answer}] ${sentence.after}`)}</span>`,
  sub: sentence.en,
  hint: withParticles(sentence.why),
  hiddenName: "ni or de?",
  name: withParticles(`${sentence.before.split(" ").at(-1)}[${sentence.answer}]`),
});

const VIEWS = { word: wordCard, sentence: sentenceCard };

const cardHtml = (card) => `
  <div class="flip${card.isSentence ? " is-sentence" : ""}">
    <button type="button" class="face front">
      <span class="face-pic">${roomPicture(card.room, "")}</span>
      <span class="face-en">${card.front}</span>
      <span class="face-tip">${card.isMissed ? "You missed this in the lesson. " : ""}${card.prompt}</span>
    </button>
    <div class="face back" inert>
      <div class="back-word"><p class="back-kana" tabindex="-1">${card.back}</p>${sayButton(card.voice, "Hear it in Japanese")}</div>
      <p class="back-sub">${card.sub}</p>
      <p class="back-hint">${card.hint}</p>
    </div>
  </div>`;

function scheduleRow(card, grade) {
  const days = grade ? reviewDays(grade, HORIZON_DAYS) : [];
  const dots = days.map((day, i) => `<i style="left:${(day / HORIZON_DAYS) * 100}%;--i:${i}"></i>`).join("");
  // The Japanese stays hidden until the card is rated, or the list would give away the answer.
  const name = `<span>${grade ? card.name : card.hiddenName}</span>`;
  const summary = grade ? `returns on day ${days.join(", ")}` : "not studied yet";
  return `<li class="${grade ? `is-${grade}` : ""}">${name}<span class="track" aria-hidden="true">${dots}</span><span class="sr-only">${summary}</span></li>`;
}

export function mountFlashcards(root, { world, store, go }) {
  const deck = buildDeck(store.get()).map(({ kind, item, isMissed }) => VIEWS[kind](item, isMissed));
  preload(deck.map((item) => item.voice));
  world.labels(false);
  world.mark();
  world.light("all");
  world.cast("home");
  world.look("sky", { ms: 1800 });

  let queue = [...deck];
  let isFlipped = false;
  let isLeaving = false;

  root.innerHTML = `
    <div class="deck">
      <div class="deck-head"><h1 tabindex="-1">Flashcards</h1><p class="left"></p></div>
      <div class="stack"><div class="card"></div></div>
      <div class="grades" role="group" aria-label="How well did you know it?">
        ${GRADES.map((grade) => `<button type="button" class="grade grade-${grade.id}" data-grade="${grade.id}"><b>${grade.label}</b><span>${grade.next}</span></button>`).join("")}
      </div>
    </div>
    <aside class="schedule">
      <h2>When each card comes back</h2>
      <p>Cards you miss return often. Cards you know wait until you’re about to forget them.</p>
      <ol></ol>
      <div class="axis" aria-hidden="true"><span>Today</span><span>10 days</span><span>20</span><span>30</span></div>
    </aside>`;
  const find = (selector) => root.querySelector(selector);
  const card = find(".card");
  const grades = [...root.querySelectorAll("[data-grade]")];

  function renderSchedule() {
    const rated = store.get().cards;
    find(".schedule ol").innerHTML = deck.map((item) => scheduleRow(item, rated[item.key])).join("");
  }

  function deal() {
    isFlipped = false;
    isLeaving = false;
    const next = queue[0];
    card.className = "card dealt";
    card.style.transform = "";
    grades.forEach((button) => { button.disabled = true; });
    find(".stack").dataset.left = Math.min(queue.length, 3);
    if (!next) {
      find(".left").textContent = "";
      card.innerHTML = `<div class="face deck-done"><h2>That’s today’s deck</h2><p>Tomorrow’s only has the cards you need.</p><button type="button" class="btn again">Go again</button><button type="button" class="btn btn-quiet lesson">Back to the lesson</button></div>`;
      find(".again").addEventListener("click", () => { queue = [...deck]; deal(); });
      find(".lesson").addEventListener("click", () => go("start"));
      return;
    }
    find(".left").textContent = queue.length === 1 ? "Last card" : `${queue.length} cards left`;
    card.innerHTML = cardHtml(next);
    find(".front").addEventListener("click", flip);
    wireVoices(card);
  }

  function flip() {
    if (isFlipped || isLeaving || !queue[0]) return;
    isFlipped = true;
    card.classList.add("flipped");
    find(".front").inert = true;
    find(".back").inert = false;
    grades.forEach((button) => { button.disabled = false; });
    find(".back-kana").focus({ preventScroll: true });
    play(queue[0].voice);
  }

  function rate(grade) {
    if (!isFlipped || isLeaving) return;
    isLeaving = true;
    const [rated, ...rest] = queue;
    store.gradeCard(rated.key, grade);
    renderSchedule();
    // A forgotten card goes to the back of today's deck instead of leaving it.
    queue = grade === "forgot" ? [...rest, rated] : rest;
    card.style.transform = "";
    card.classList.add(grade === "forgot" ? "throw-left" : "throw-right");
    setTimeout(() => {
      deal();
      find(".front, .again").focus({ preventScroll: true });
    }, THROW_MS);
  }

  grades.forEach((button) => button.addEventListener("click", () => rate(button.dataset.grade)));

  let dragFrom = null;
  card.addEventListener("pointerdown", (event) => {
    if (isFlipped && !isLeaving && !event.target.closest("button")) dragFrom = event.clientX;
  });
  const onMove = (event) => {
    if (dragFrom === null) return;
    const dx = event.clientX - dragFrom;
    card.classList.add("dragging");
    card.style.transform = `translateX(${dx}px) rotate(${dx * TILT_PER_PX}deg)`;
  };
  const onUp = (event) => {
    if (dragFrom === null) return;
    const dx = event.type === "pointercancel" ? 0 : event.clientX - dragFrom;
    dragFrom = null;
    card.classList.remove("dragging");
    card.style.transform = "";
    if (Math.abs(dx) > SWIPE_PX) rate(dx < 0 ? "forgot" : "got");
  };
  const onKey = (event) => {
    if (KEY_GRADES[event.key]) rate(KEY_GRADES[event.key]);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("keydown", onKey);

  renderSchedule();
  deal();
  return {
    leave: () => {
      stop();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    },
  };
}
