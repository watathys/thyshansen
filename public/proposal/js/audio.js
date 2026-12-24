/**
 * Plays the recorded Japanese lines, plus two small chimes. One audio element
 * is reused for everything, because phones only trust an element that first
 * played during a tap.
 */
import { LINES } from "./lines.js";

const FALLBACK_MS_PER_CHARACTER = 190;
const element = new Audio();
let finishCurrent = () => {};
let context = null;
let muted = false;

const urlFor = (voice) => `/proposal/audio/${voice}.mp3`;

export function stop() {
  element.pause();
  finishCurrent();
}

/**
 * Resolves `true` when the line ends, or `false` if it was cut off. If the
 * recording can't play, it waits about as long as the line would have taken.
 */
export function play(voice) {
  stop();
  return new Promise((resolve) => {
    let timer;
    const finish = (isComplete = false) => {
      clearTimeout(timer);
      element.onended = null;
      finishCurrent = () => {};
      resolve(isComplete);
    };
    const waitInstead = () => {
      if (finishCurrent !== finish) return;
      timer = setTimeout(() => finish(true), LINES[voice].length * FALLBACK_MS_PER_CHARACTER);
    };
    finishCurrent = finish;
    element.onended = () => finish(true);
    element.src = urlFor(voice);
    element.play().catch(waitInstead);
  });
}

/** Downloads lines ahead of time so they start without a gap. */
export const preload = (voices) => voices.forEach((voice) => fetch(urlFor(voice)).catch(() => {}));

export const isMuted = () => muted;
export function setMuted(next) {
  muted = next;
  element.muted = next;
}

const NOTES = { right: [659.3, 987.8], wrong: [311.1] };

/** A soft wooden chime. */
export function chime(kind) {
  if (muted) return;
  context ??= new AudioContext();
  context.resume();
  NOTES[kind].forEach((frequency, i) => {
    const start = context.currentTime + i * 0.09;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    const tone = context.createOscillator();
    tone.type = "triangle";
    tone.frequency.value = frequency;
    tone.connect(gain).connect(context.destination);
    tone.start(start);
    tone.stop(start + 0.55);
  });
}
