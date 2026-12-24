import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { frameBox } from "../public/proposal/js/camera.js";
import { buildDeck } from "../public/proposal/js/deck.js";
import { CARDS, IDEA, PICKS, QUESTIONS, ROOMS, SENTENCES, STORY } from "../public/proposal/js/lesson-data.js";
import { LINES } from "../public/proposal/js/lines.js";
import { SAMPLE_STATE, summarize } from "../public/proposal/js/notes.js";
import { STORY_WORDS, toPhrases } from "../public/proposal/js/story-words.js";
import { createStore } from "../public/proposal/js/store.js";

const AUDIO = new URL("../public/proposal/audio/", import.meta.url);

const voicesInLesson = [
  ...[...STORY, ...IDEA, ...PICKS].map((item) => item.voice),
  ...QUESTIONS.flatMap((item) => [item.voice, item.answerVoice]),
  ...CARDS.map((card) => `word-${card.room}`),
];

test("every line the lesson speaks is written down and recorded", () => {
  for (const voice of voicesInLesson) assert.ok(LINES[voice], `${voice} is missing from lines.js`);
  for (const voice of Object.keys(LINES)) assert.ok(existsSync(new URL(`${voice}.mp3`, AUDIO)), `${voice}.mp3 is missing`);
});

test("no recording is left over from an old version of the lines", () => {
  const extra = readdirSync(AUDIO).filter((file) => !LINES[file.replace(".mp3", "")]);
  assert.deepEqual(extra, []);
});

test("every scene names a real room", () => {
  const known = [...ROOMS.map((room) => room.id), "wide"];
  for (const { scene } of [...STORY, ...IDEA, ...PICKS, ...QUESTIONS]) {
    assert.ok(known.includes(scene.room), scene.room);
  }
});

test("every quick choice uses the particle its sentence is recorded with", () => {
  for (const pick of PICKS) assert.ok(["に", "で"].includes(pick.answer));
  assert.equal(PICKS.find((pick) => pick.id === "tv").answer, "で");
  assert.equal(PICKS.find((pick) => pick.id === "dog").answer, "に");
});

test("the camera centres a room in the space a side panel leaves free", () => {
  const screen = { width: 1000, height: 500 };
  const safe = { x: 0, y: 0, width: 600, height: 500 };
  const [x, y, width, height] = frameBox([100, 100, 300, 100], screen, safe);
  const scale = screen.width / width;
  assert.equal(scale, 2);
  assert.equal(height, 250);
  assert.equal((100 + 150 - x) * scale, 300);
  assert.equal((100 + 50 - y) * scale, 250);
});

test("a wrong quick choice reaches the tutor's notes", () => {
  const store = createStore();
  store.addAttempt("picks", "tv", { ok: false, code: "particle", text: "いまに テレビを みます。" });
  assert.equal(summarize(store.get()).patterns[0].count, 1);
  store.reset();
  assert.equal(summarize(store.get()).patterns.length, 0);
});

test("the sample student's notes point to に and で", () => {
  assert.equal(summarize(SAMPLE_STATE).patterns[0].title, "[に] (ni) and [で] (de)");
});

const missed = { ok: false, code: "particle", text: "" };

test("with nothing missed, the deck opens with one に sentence and one で sentence", () => {
  const deck = buildDeck(createStore().get());
  assert.deepEqual(deck.slice(0, 3).map((card) => card.kind), ["sentence", "sentence", "word"]);
  assert.deepEqual(deck.slice(0, 2).map((card) => card.item.answer), ["に", "で"]);
});

test("a grammar mistake in the lesson comes back first in the flashcards", () => {
  for (const [step, id, sentence] of [["picks", "brush", "brush"], ["answers", "dog", "dog"]]) {
    const store = createStore();
    store.addAttempt(step, id, missed);
    const [first] = buildDeck(store.get());
    assert.equal(first.item.id, sentence);
    assert.equal(first.isMissed, true);
  }
});

test("every sentence card points at lesson steps that exist", () => {
  const ids = { picks: PICKS.map(({ id }) => id), answers: QUESTIONS.map(({ id }) => id) };
  for (const { from } of SENTENCES) for (const [step, id] of from) assert.ok(ids[step].includes(id), id);
});

test("every word in the story can be tapped, and has a meaning", () => {
  for (const { voice, jp } of STORY) {
    const parts = toPhrases(jp, STORY_WORDS[voice]).flat();
    const tapped = parts.filter((part) => part.word);
    assert.equal(tapped.length, STORY_WORDS[voice].length, `${voice} has a word that isn't in the line`);
    for (const { text } of parts.filter((part) => !part.word)) assert.match(text, /[。！]/, `${voice}: ${text} has no meaning`);
    for (const { word } of tapped) assert.ok(word.romaji && word.meaning, word.text);
  }
});

test("splitting a line into words keeps its text and its line breaks", () => {
  const { voice, jp } = STORY[2];
  const phrases = toPhrases(jp, STORY_WORDS[voice]).map((phrase) => phrase.map((part) => part.word?.text ?? part.text).join(""));
  assert.equal(phrases.join(" "), jp.replace(/[[\]]/g, ""));
});
