/** Step 3: the course's own self-check questions, with answers actually checked. */
import { QUESTIONS, ROOMS } from "./lesson-data.js";
import { checkAnswer } from "./checker.js";
import { answerBoxHtml, wireAnswerBox } from "./answer-box.js";
import { chime, play, preload, stop } from "./audio.js";
import { escapeHtml, sayButton, wireVoices, withParticles } from "./dom.js";

export function mountPractice(panel, { world, store, go }) {
  preload(QUESTIONS.flatMap((question) => [question.voice, question.answerVoice]));
  panel.innerHTML = `
    <p class="count"></p>
    <div class="ask"><h2 class="ask-jp" lang="ja" tabindex="-1"></h2><span class="ask-say"></span></div>
    <p class="ask-romaji"></p>
    <p class="ask-en"></p>
    ${answerBoxHtml({ id: "practice-answer" })}
    <div class="feedback" aria-live="polite"></div>`;
  const find = (selector) => panel.querySelector(selector);
  const feedback = find(".feedback");
  const box = wireAnswerBox(panel, { onAnswer: submit });
  let index = 0;
  let misses = 0;
  let isSolved = false;

  function showQuestion() {
    const question = QUESTIONS[index];
    misses = 0;
    isSolved = false;
    find(".count").textContent = `Question ${index + 1} of ${QUESTIONS.length}`;
    find(".ask-jp").textContent = question.jp;
    find(".ask-say").innerHTML = sayButton(question.voice, "Hear the question");
    find(".ask-romaji").textContent = question.romaji;
    find(".ask-en").textContent = question.en;
    wireVoices(find(".ask-say"));
    feedback.innerHTML = "";
    feedback.className = "feedback";
    box.clear();
    box.setOptions(question.options);
    panel.classList.remove("solved");
    world.labels(true);
    world.light("all");
    world.cast("tv");
    world.mark();
    world.look("house", { near: question.scene.room });
  }

  function submit(text) {
    if (isSolved) return;
    const question = QUESTIONS[index];
    const result = checkAnswer(question.spec, text);
    if (result.code !== "empty") {
      store.addAttempt("answers", question.id, { ...result, text });
      chime(result.ok ? "right" : "wrong");
    }
    if (result.ok) {
      showCorrect(question);
      return;
    }
    misses += result.code === "empty" ? 0 : 1;
    feedback.className = "feedback retry";
    feedback.innerHTML = `<p>${withParticles(result.message)}</p>${misses > 1 ? `<p>A full answer: <b lang="ja">${escapeHtml(question.model)}</b></p>` : ""}`;
    feedback.scrollIntoView({ block: "nearest" });
  }

  function showCorrect(question) {
    const isLast = index === QUESTIONS.length - 1;
    const { room, cast, mark } = question.scene;
    isSolved = true;
    panel.classList.add("solved");
    world.labels(false);
    world.light(room);
    world.cast(cast);
    world.mark(mark);
    world.look(room);
    play(question.answerVoice);
    feedback.className = "feedback correct";
    feedback.innerHTML = `<p class="solved-line" lang="ja">${escapeHtml(question.model)}。</p>
      <p>${misses ? "You fixed it yourself." : "Right, first try."}</p>
      <button type="button" class="btn">${isLast ? "Next: what your tutor sees" : "Next question"}</button>`;
    const next = feedback.querySelector(".btn");
    next.addEventListener("click", () => {
      if (isLast) {
        go("tutor");
        return;
      }
      index += 1;
      showQuestion();
      find(".ask-jp").focus({ preventScroll: true });
    });
    next.focus({ preventScroll: true });
  }

  world.onRoom((roomId) => {
    if (isSolved) return;
    box.set(`${ROOMS.find((room) => room.id === roomId).kana} `);
    box.focus();
  });
  showQuestion();
  return {
    leave: () => {
      stop();
      world.onRoom(null);
      world.labels(false);
    },
  };
}
