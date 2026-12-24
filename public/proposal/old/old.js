/** Draws the current lesson under the problems and fixes, and lets a visitor submit the self check. */
import { lessonHtml } from "./content.js";

const replica = document.querySelector(".replica");
replica.innerHTML = lessonHtml();

const result = replica.querySelector(".result");
replica.querySelector(".submit button").addEventListener("click", () => {
  const written = [...replica.querySelectorAll("textarea")].map((area) => area.value.trim()).find(Boolean);
  result.hidden = false;
  result.textContent = written
    ? `You wrote “${written}”. The self check marks every answer correct, so this counts as right.`
    : "You left these blank. Type anything at all, then submit again.";
  result.scrollIntoView({ block: "nearest" });
});
