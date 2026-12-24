import test from "node:test";
import assert from "node:assert/strict";
import { toKana, normalize, checkAnswer } from "../public/proposal/js/checker.js";
import { QUESTIONS } from "../public/proposal/js/lesson-data.js";
import { reviewDays } from "../public/proposal/js/srs.js";
import { SAMPLE_STATE, hasPracticed, summarize } from "../public/proposal/js/notes.js";

const question = (id) => QUESTIONS.find((q) => q.id === id).spec;

test("converts romaji to kana, including n, double consonants and y-sounds", () => {
  assert.equal(toKana("daidokoro ni arimasu", { final: true }), "だいどころ に あります");
  assert.equal(toKana("genkan de nugimasu", { final: true }), "げんかん で ぬぎます");
  assert.equal(toKana("senmenjo", { final: true }), "せんめんじょ");
  assert.equal(toKana("shinshitsu", { final: true }), "しんしつ");
  assert.equal(toKana("kitte", { final: true }), "きって");
  assert.equal(toKana("hon", { final: true }), "ほん");
});

test("leaves an unfinished syllable alone while the student is still typing", () => {
  assert.equal(toKana("genk"), "げんk");
  assert.equal(toKana("gen"), "げn");
  assert.equal(toKana("sh"), "sh");
});

test("treats kanji, katakana, spacing and punctuation as the same answer", () => {
  assert.equal(normalize("台所に あります。"), "だいどころにあります");
  assert.equal(normalize("ベランダに います"), "べらんだにいます");
});

test("accepts correct answers in kana, kanji, romaji and full sentences", () => {
  for (const answer of [
    "だいどころに あります",
    "台所にあります。",
    "daidokoro ni arimasu",
    "すいはんきは だいどころに あります。",
  ]) {
    assert.equal(checkAnswer(question("rice-cooker"), answer).ok, true, answer);
  }
  assert.equal(checkAnswer(question("dog"), "いぬは ベランダに います").ok, true);
  assert.equal(checkAnswer(question("shoes"), "げんかんで くつを ぬぎます").ok, true);
  assert.equal(checkAnswer(question("tv"), "今でテレビを見ます").ok, true);
  assert.equal(checkAnswer(question("tv"), "いまで みています").ok, true);
});

test("names the particle mistake in both directions", () => {
  assert.equal(checkAnswer(question("rice-cooker"), "だいどころで あります").code, "particle");
  assert.equal(checkAnswer(question("shoes"), "げんかんに ぬぎます").code, "particle");
  assert.equal(checkAnswer(question("rice-cooker"), "だいどころ あります").code, "particle-missing");
});

test("separates living things from objects", () => {
  assert.equal(checkAnswer(question("dog"), "ベランダに あります").code, "living");
  assert.equal(checkAnswer(question("rice-cooker"), "だいどころに います").code, "living");
});

test("does not mistake the verb います for the room いま", () => {
  assert.equal(checkAnswer(question("dog"), "います").code, "no-place");
  assert.equal(checkAnswer(question("dog"), "いまに います").code, "place");
});

test("catches wrong rooms, missing verbs, empty and unreadable answers", () => {
  assert.equal(checkAnswer(question("rice-cooker"), "しんしつに あります").code, "place");
  assert.equal(checkAnswer(question("rice-cooker"), "だいどころに").code, "verb");
  assert.equal(checkAnswer(question("rice-cooker"), "  ").code, "empty");
  assert.equal(checkAnswer(question("rice-cooker"), "asdf").code, "no-place");
});

test("treats です as natural but asks for the full pattern", () => {
  assert.equal(checkAnswer(question("rice-cooker"), "だいどころです").code, "short");
});

test("every model answer and suggested answer behaves as labelled", () => {
  for (const item of QUESTIONS) {
    assert.equal(checkAnswer(item.spec, item.model).ok, true, item.model);
    for (const option of item.options) {
      assert.equal(checkAnswer(item.spec, option.text).ok, option.ok, option.text);
    }
  }
});

test("spaces reviews further apart when a word was easy", () => {
  assert.deepEqual(reviewDays("forgot", 30), [0, 1, 3, 7, 16]);
  assert.deepEqual(reviewDays("got", 30), [4, 14]);
  assert.ok(reviewDays("hard", 30).length > reviewDays("got", 30).length);
});

test("tutor notes count repeated mistakes and keep the latest example", () => {
  const miss = (code, text) => ({ ok: false, code, text });
  const right = { ok: true, code: "correct", text: "" };
  const notes = summarize({
    picks: {},
    cards: { げんかん: "got", おしいれ: "forgot", わしつ: "hard" },
    answers: { shoes: [miss("particle", "a"), right], dog: [miss("living", "b"), right], "rice-cooker": [right], tv: [miss("particle", "c"), right] },
  });
  assert.deepEqual(notes.patterns.map((p) => [p.count, p.example]), [[2, "c"], [1, "b"]]);
  assert.deepEqual(notes.shakyWords, ["おしいれ", "わしつ"]);
  assert.equal(notes.firstTry, 1);
  assert.equal(notes.asked, 4);
});

test("the sample student is only a stand-in for an empty state", () => {
  assert.equal(hasPracticed({ picks: {}, cards: {}, answers: {} }), false);
  assert.equal(hasPracticed(SAMPLE_STATE), true);
});

test("rejects negatives, questions and words that only start like the verb", () => {
  for (const [id, answer, code] of [
    ["rice-cooker", "だいどころに ありません", "negative"],
    ["shoes", "げんかんで ぬぎません", "negative"],
    ["tv", "いまで みない", "negative"],
    ["rice-cooker", "だいどころに ありますか", "question"],
    ["rice-cooker", "だいどころに ありがとう", "verb"],
    ["shoes", "げんかんで ぬいぐるみ", "verb"],
    ["rice-cooker", "だいどころに ありました", "tense"],
  ]) {
    assert.equal(checkAnswer(question(id), answer).code, code, answer);
  }
  assert.equal(checkAnswer(question("shoes"), "げんかんで ぬぎませんでした").code, "negative");
});

test("accepts casual, emphatic and more specific correct Japanese", () => {
  for (const [spec, answer] of [
    [question("shoes"), "げんかんで ぬぐ"],
    [question("shoes"), "玄関で靴を脱ぐ"],
    [question("shoes"), "げんかんで ぬぎますよね"],
    [question("shoes"), "げんかんで ぬぎます〜！"],
    [question("tv"), "いまの ソファで みます"],
    [question("tv"), "居間でテレビを観ます"],
    [question("tv"), "いまで みてる"],
    [question("rice-cooker"), "台所の中にあります"],
    [question("rice-cooker"), "だいどころに すいはんきが あります"],
    [question("dog"), "ベランダに いるよ"],
  ]) {
    assert.equal(checkAnswer(spec, answer).ok, true, answer);
  }
});

test("reads the double-n that Japanese keyboards use, typed all at once or key by key", () => {
  const typed = (keys) => toKana([...keys].reduce((text, key) => toKana(text + key), ""), { final: true });
  for (const [keys, kana] of [
    ["genkann de nugimasu", "げんかん で ぬぎます"],
    ["senmennjo", "せんめんじょ"],
    ["shinnshitsu", "しんしつ"],
    ["onna", "おんな"],
    ["konnnichiha", "こんにちは"],
    ["konnichiha", "こんにちは"],
  ]) {
    assert.equal(toKana(keys, { final: true }), kana, keys);
    assert.equal(typed(keys), kana, `${keys} key by key`);
  }
});

test("tutor notes report misses that fit no pattern", () => {
  const notes = summarize({ picks: {}, cards: {}, answers: { dog: [{ ok: false, code: "place", text: "わしつに います" }] } });
  assert.deepEqual(notes.patterns, []);
  assert.deepEqual(notes.otherMisses, ["わしつに います"]);
});

test("asks for the present when an answer slips into the past", () => {
  assert.equal(checkAnswer(question("shoes"), "げんかんで ぬぎました").code, "tense");
  assert.equal(checkAnswer(question("tv"), "いまで みた").code, "tense");
});

test("the pronunciation shown under each suggestion spells that suggestion", () => {
  for (const { options } of QUESTIONS) {
    for (const { text, romaji } of options) {
      assert.equal(normalize(romaji), normalize(text), text);
    }
  }
});
