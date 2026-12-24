/** The page a student lands on before the lesson: what today covers, and a way in. */
import { LESSON } from "./lesson-data.js";
import { withParticles } from "./dom.js";

export function mountStart(panel, { world, go }) {
  world.labels(false);
  world.light("all");
  world.cast("home");
  world.mark();
  world.look("above");
  panel.innerHTML = `
    <div class="intro">
      <h1 tabindex="-1"><span>${LESSON.unit}</span> ${LESSON.title}</h1>
      <p class="lesson-number">Lesson ${LESSON.number}</p>
      <p class="today-goal">${withParticles(LESSON.goal)}</p>
      <button type="button" class="btn btn-big">Start lesson</button>
    </div>`;
  panel.querySelector("button").addEventListener("click", () => go("story"));
  return {};
}
