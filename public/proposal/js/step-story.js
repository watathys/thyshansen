/** Step 1: the unit's story as a short narrated film. */
import { STORY } from "./lesson-data.js";
import { play, preload, stop } from "./audio.js";
import { ICONS } from "./dom.js";
import { STORY_WORDS } from "./story-words.js";
import { wireWords, wordsHtml } from "./word-card.js";

const ARRIVE_MS = 900;
const LINGER_MS = 1300;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

export function mountStory(panel, { world, go, corner }) {
  preload(STORY.map((shot) => shot.voice));
  panel.innerHTML = `
    <div class="subtitle" aria-live="polite"><p class="subtitle-jp" lang="ja"></p><p class="subtitle-en"></p></div>
    <p class="word-tip">Tap any word to see what it means.</p>
    <div class="word-card" role="status" hidden></div>
    <div class="transport">
      <button type="button" class="icon-btn previous" aria-label="Previous scene">${ICONS.back}</button>
      <button type="button" class="icon-btn toggle"></button>
      <button type="button" class="icon-btn forward">${ICONS.forward}</button>
      <div class="shots">${STORY.map((_, i) => `<button type="button" class="shot" aria-label="Scene ${i + 1} of ${STORY.length}"></button>`).join("")}</div>
      <button type="button" class="btn next" hidden>Next</button>
    </div>`;
  const find = (selector) => panel.querySelector(selector);
  const shots = [...panel.querySelectorAll(".shot")];
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "skip";
  skip.innerHTML = "Skip<span> story</span>";
  skip.setAttribute("aria-label", "Skip story");
  corner.prepend(skip);
  const goOn = () => go("idea");
  const words = wireWords(find(".subtitle-jp"), find(".word-card"), {
    getWords: () => STORY_WORDS[STORY[index].voice],
    onOpen: () => {
      find(".word-tip").classList.add("used");
      pause();
    },
  });
  let index = 0;
  let run = 0;
  let isPlaying = false;
  let isFinished = false;

  function show(next) {
    index = next;
    const { voice, jp, en, scene } = STORY[index];
    const isLast = index === STORY.length - 1;
    words.close();
    find(".subtitle-jp").innerHTML = wordsHtml(jp, STORY_WORDS[voice]);
    find(".previous").disabled = index === 0;
    find(".forward").setAttribute("aria-label", isLast ? "Next: the rule" : "Next scene");
    find(".subtitle-en").textContent = en;
    shots.forEach((shot, i) => {
      shot.classList.toggle("done", i < index);
      shot.classList.toggle("now", i === index);
    });
    world.look(scene.room, { ms: 2000 });
    world.light(scene.room === "wide" ? "all" : scene.room);
    world.cast(scene.cast);
  }

  function setPlaying(next) {
    isPlaying = next;
    find(".toggle").innerHTML = next ? ICONS.pause : ICONS.play;
    find(".toggle").setAttribute("aria-label", next ? "Pause" : "Play");
  }

  async function playFrom(start) {
    run += 1;
    const id = run;
    setPlaying(true);
    isFinished = false;
    for (let i = start; i < STORY.length; i += 1) {
      show(i);
      await wait(ARRIVE_MS);
      if (id !== run) return;
      await play(STORY[i].voice);
      if (id !== run) return;
      await wait(LINGER_MS);
      if (id !== run) return;
    }
    setPlaying(false);
    isFinished = true;
    find(".next").hidden = false;
    skip.hidden = true;
    find(".next").focus({ preventScroll: true });
  }

  function pause() {
    run += 1;
    stop();
    setPlaying(false);
  }

  find(".toggle").addEventListener("click", () => {
    if (isPlaying) pause();
    else playFrom(isFinished ? 0 : index);
  });
  find(".previous").addEventListener("click", () => playFrom(Math.max(index - 1, 0)));
  find(".forward").addEventListener("click", () => (index === STORY.length - 1 ? goOn() : playFrom(index + 1)));
  shots.forEach((shot, i) => shot.addEventListener("click", () => playFrom(i)));
  find(".next").addEventListener("click", goOn);
  skip.addEventListener("click", goOn);

  world.labels(false);
  world.mark();
  // Opened from a link, the page may not make sound until it has been tapped.
  if (navigator.userActivation?.hasBeenActive === false) {
    show(0);
    setPlaying(false);
  } else {
    playFrom(0);
  }
  return {
    leave: () => {
      pause();
      words.destroy();
      skip.remove();
    },
  };
}
