/** Step 2: the lesson's one idea, に against で, then four quick choices. */
import { IDEA, PICKS } from "./lesson-data.js";
import { chime, play, preload, stop } from "./audio.js";
import { sayButton, wireVoices, withParticles } from "./dom.js";

const PARTICLE_CLASS = { に: "ni", で: "de" };

export function mountIdea(panel, { world, store, go }) {
  preload([...IDEA, ...PICKS].map((item) => item.voice));
  let index = 0;

  const setScene = ({ room, cast, mark }, isMarked) => {
    world.look(room);
    world.light(room);
    world.cast(cast);
    if (isMarked) world.mark(mark);
    else world.mark();
  };

  function showIdea() {
    panel.innerHTML = `
      <h2 tabindex="-1">Same kitchen, two different words</h2>
      <p>English says “in the kitchen” both times. Japanese picks a word based on what the kitchen is for. Tap each one.</p>
      <div class="ideas">${IDEA.map((idea, i) => `
        <button type="button" class="idea idea-${PARTICLE_CLASS[idea.particle]}" data-idea="${i}">
          <b lang="ja">${idea.particle}</b><span class="idea-title">${idea.romaji}: ${idea.title}</span>
          <span class="idea-jp" lang="ja">${withParticles(idea.jp)}</span><span class="idea-en">${idea.en} ${idea.note}</span>
        </button>`).join("")}</div>
      <button type="button" class="btn go">Try it</button>`;
    const buttons = [...panel.querySelectorAll(".idea")];
    const select = (i) => {
      buttons.forEach((button, j) => button.setAttribute("aria-pressed", String(i === j)));
      setScene(IDEA[i].scene, true);
    };
    buttons.forEach((button, i) => button.addEventListener("click", () => {
      select(i);
      play(IDEA[i].voice);
    }));
    panel.querySelector(".go").addEventListener("click", () => showPick(0));
    select(0);
  }

  function showPick(next) {
    index = next;
    const pick = PICKS[index];
    stop();
    setScene(pick.scene, false);
    panel.innerHTML = `
      <p class="count">${index + 1} of ${PICKS.length}</p>
      <h2 class="blank" lang="ja" tabindex="-1">${pick.before}<span class="slot">？</span> ${pick.after}</h2>
      <p>${pick.en}</p>
      <div class="picks">
        <button type="button" class="pick pick-ni" data-pick="に"><b lang="ja">に</b><span>ni: it’s there</span></button>
        <button type="button" class="pick pick-de" data-pick="で"><b lang="ja">で</b><span>de: it happens there</span></button>
      </div>
      <div class="feedback" aria-live="polite"></div>`;
    panel.querySelectorAll("[data-pick]").forEach((button) => {
      button.addEventListener("click", () => choose(button));
    });
    panel.querySelector("h2").focus({ preventScroll: true });
    world.reframe();
  }

  function choose(button) {
    const pick = PICKS[index];
    const particle = button.dataset.pick;
    const isRight = particle === pick.answer;
    const feedback = panel.querySelector(".feedback");
    store.addAttempt("picks", pick.id, { ok: isRight, code: isRight ? "correct" : "particle", text: `${pick.before}${particle} ${pick.after}` });
    chime(isRight ? "right" : "wrong");
    if (!isRight) {
      button.disabled = true;
      feedback.className = "feedback retry";
      feedback.innerHTML = `<p>${withParticles(pick.why)}</p>`;
      return;
    }
    const isLast = index === PICKS.length - 1;
    panel.querySelectorAll("[data-pick]").forEach((other) => { other.disabled = true; });
    button.classList.add("chosen");
    panel.querySelector(".slot").outerHTML = withParticles(`[${particle}]`);
    world.mark(pick.scene.mark);
    feedback.className = "feedback correct";
    feedback.innerHTML = `<div class="feedback-row">${sayButton(pick.voice, "Hear the sentence")}<button type="button" class="btn">${isLast ? "Next: full answers" : "Next"}</button></div>`;
    wireVoices(feedback);
    const next = feedback.querySelector(".btn");
    next.addEventListener("click", () => (isLast ? go("practice") : showPick(index + 1)));
    next.focus({ preventScroll: true });
    play(pick.voice);
  }

  world.labels(false);
  showIdea();
  return { leave: stop };
}
