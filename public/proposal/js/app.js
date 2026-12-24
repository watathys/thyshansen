/** Moves between the screens of the new lesson. The address bar names the screen. */
import { createStore } from "./store.js";
import { createWorld } from "./world.js";
import { isMuted, setMuted } from "./audio.js";
import { ICONS } from "./dom.js";
import { mountStart } from "./step-start.js";
import { mountStory } from "./step-story.js";
import { mountIdea } from "./step-idea.js";
import { mountPractice } from "./step-practice.js";
import { mountTutor } from "./step-tutor.js";
import { mountFlashcards } from "./flashcards.js";

/** `layout` decides where the panel sits, and so which part of the screen the house gets. */
const SCREENS = {
  start: { mount: mountStart, layout: "intro" },
  story: { mount: mountStory, layout: "film" },
  idea: { mount: mountIdea, layout: "side" },
  practice: { mount: mountPractice, layout: "side" },
  tutor: { mount: mountTutor, layout: "side" },
  flashcards: { mount: mountFlashcards, layout: "deck" },
};
/** A panel at least this much of the screen's width sits under the house, not beside it. */
const FULL_WIDTH_SHARE = 0.62;

const bar = document.querySelector(".bar");
const panel = document.querySelector(".panel");
/** The top right of the bar, where a screen can add a button of its own. */
const corner = document.querySelector(".corner");
const soundButton = document.querySelector(".sound");
const steps = [...document.querySelectorAll(".steps a")];
const store = createStore();

function getSafeArea() {
  const { innerWidth, innerHeight } = window;
  const top = bar.getBoundingClientRect().bottom;
  const box = panel.getBoundingClientRect();
  if (panel.dataset.layout === "deck") return { x: 0, y: 0, width: innerWidth, height: innerHeight };
  if (box.width > innerWidth * FULL_WIDTH_SHARE) return { x: 0, y: top, width: innerWidth, height: box.top - top };
  const isOnRight = box.left > innerWidth - box.right;
  return isOnRight
    ? { x: 0, y: top, width: box.left, height: innerHeight - top }
    : { x: box.right, y: top, width: innerWidth - box.right, height: innerHeight - top };
}

const world = createWorld(document.querySelector(".world"), getSafeArea);
let current = null;
let currentId = null;

function open(id) {
  if (id === currentId) return;
  const isFirst = currentId === null;
  current?.leave?.();
  currentId = id;
  world.onRoom(null);
  const { mount, layout } = SCREENS[id];
  panel.dataset.layout = layout;
  panel.dataset.screen = id;
  panel.classList.remove("solved");
  document.body.dataset.screen = id;
  panel.innerHTML = "";
  panel.scrollTop = 0;
  current = mount(panel, { world, store, go, corner });
  // The panel now has its content and its size, so the camera can frame around it.
  world.reframe();
  const order = Object.keys(SCREENS);
  steps.forEach((step) => {
    const stepId = step.hash.slice(1);
    step.classList.toggle("done", order.indexOf(stepId) < order.indexOf(id));
    if (stepId === id) step.setAttribute("aria-current", "step");
    else step.removeAttribute("aria-current");
  });
  document.querySelectorAll(".tabs a").forEach((tab) => {
    const isCurrent = (tab.hash === "#flashcards") === (id === "flashcards");
    if (isCurrent) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  if (!isFirst) panel.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
}

const screenFromHash = () => (SCREENS[location.hash.slice(1)] ? location.hash.slice(1) : "start");

function go(id) {
  location.hash = id;
}

soundButton.innerHTML = ICONS.sound;
soundButton.addEventListener("click", () => {
  setMuted(!isMuted());
  soundButton.innerHTML = isMuted() ? ICONS.muted : ICONS.sound;
  soundButton.setAttribute("aria-label", isMuted() ? "Turn sound on" : "Turn sound off");
});

window.addEventListener("hashchange", () => open(screenFromHash()));
new ResizeObserver(() => world.reframe()).observe(panel);
open(screenFromHash());
