/** Step 4: what the human tutor sees, and the way into review. */
import { SAMPLE_STATE, hasPracticed, summarize } from "./notes.js";
import { stop } from "./audio.js";
import { escapeHtml, sayButton, wireVoices, withParticles } from "./dom.js";

const patternHtml = (pattern) => `
  <li><h3>${withParticles(pattern.title)}</h3>
    <p>Missed ${pattern.count === 1 ? "once" : `${pattern.count} times`}: <span class="quote" lang="ja">${escapeHtml(pattern.example)}</span></p>
    <p class="try">Try asking “${pattern.askEn}” <span class="keep"><b lang="ja">${pattern.ask}</b> ${sayButton(pattern.voice, "Hear the question")}</span></p></li>`;

const otherHtml = (texts) => `
  <li><h3>Other missed answers</h3><p>Most recently <span class="quote" lang="ja">${escapeHtml(texts.at(-1))}</span></p></li>`;

function focusHtml({ patterns, otherMisses }) {
  if (!patterns.length && !otherMisses.length) return "<p>No mistakes this time. Your tutor can go straight to conversation.</p>";
  return `<ul class="patterns">${patterns.map(patternHtml).join("")}${otherMisses.length ? otherHtml(otherMisses) : ""}</ul>`;
}

export function mountTutor(panel, { world, store, go }) {
  const state = store.get();
  const isSample = !hasPracticed(state);
  const notes = summarize(isSample ? SAMPLE_STATE : state);
  world.labels(false);
  world.mark();
  world.light("all");
  world.cast("home");
  world.look("wide");
  panel.innerHTML = `
    <h2 tabindex="-1">What your tutor sees</h2>
    <p>${isSample ? "This is a sample student. Do the lesson and these notes become yours." : "Built from the answers you just gave, so your tutor knows what to work on before you meet."}</p>
    <div class="note-card">
      ${notes.asked ? `<p class="score"><b>${notes.firstTry} of ${notes.asked}</b> questions right on the first try</p>` : ""}
      ${focusHtml(notes)}
    </div>
    <p class="comes-back">Anything you missed goes to the top of your flashcards, and keeps coming back until you know it.</p>
    <div class="actions"><button type="button" class="btn cards">Review with flashcards</button><button type="button" class="btn btn-quiet again">Start over</button></div>`;
  wireVoices(panel);
  panel.querySelector(".cards").addEventListener("click", () => go("flashcards"));
  panel.querySelector(".again").addEventListener("click", () => {
    store.reset();
    go("start");
  });
  return { leave: stop };
}
