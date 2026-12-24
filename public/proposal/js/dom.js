/** Small DOM helpers shared by every screen. */
import { play } from "./audio.js";

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ESCAPES[char]);

const PARTICLE_CLASS = { に: "p-ni", で: "p-de" };

/** Escapes text, then draws `[に]` and `[で]` as coloured particles that stay with the word before them. */
export const withParticles = (text) =>
  escapeHtml(text)
    .replace(/([^\s[\]]*)\[([にで])\]/g, (_, word, particle) =>
      `<span class="keep">${word}<b class="p ${PARTICLE_CLASS[particle]}" lang="ja">${particle}</b></span>`);

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const ICONS = {
  play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3h4v14H4zM12 3h4v14h-4z" fill="currentColor"/></svg>',
  back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h3v12H4zM17 4v12L8 10z" fill="currentColor"/></svg>',
  forward: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4h3v12h-3zM3 4v12l9-6z" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h3l5-4v14l-5-4H2z" fill="currentColor"/><path d="M13 7q2 3 0 6M15.500 4.500q4 5.500 0 11" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" fill="none"/></svg>',
  muted: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h3l5-4v14l-5-4H2z" fill="currentColor"/><path d="M13 7.500l5 5M18 7.500l-5 5" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg>',
};

/** A button that plays one recording from lines.js. */
export const sayButton = (voice, label = "Listen") =>
  `<button type="button" class="icon-btn say" data-voice="${voice}" aria-label="${label}" title="${label}">${ICONS.sound}</button>`;

/** Wires every `[data-voice]` button inside a container. */
export function wireVoices(root) {
  root.querySelectorAll("[data-voice]").forEach((button) => {
    button.addEventListener("click", async () => {
      button.classList.add("playing");
      await play(button.dataset.voice);
      button.classList.remove("playing");
    });
  });
}
