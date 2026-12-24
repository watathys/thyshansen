/** Turns a student's practice into what a tutor should know before they meet. */

const PATTERNS = [
  {
    codes: ["particle", "particle-missing"],
    title: "[に] (ni) and [で] (de)",
    ask: "いつも どこで ごはんを たべますか。",
    voice: "tutor-particle",
    askEn: "Where do you usually eat?",
  },
  {
    codes: ["living"],
    title: "あります for objects, います for living things",
    ask: "いま うちに だれが いますか。",
    voice: "tutor-living",
    askEn: "Who is at your house right now?",
  },
  {
    codes: ["tense"],
    title: "Past tense",
    ask: "きのう なにを しましたか。",
    voice: "tutor-tense",
    askEn: "What did you do yesterday?",
  },
];

/** Shown until the visitor has practiced something. */
export const SAMPLE_STATE = {
  picks: {},
  cards: { げんかん: "got", おしいれ: "forgot", だいどころ: "got", しんしつ: "got", わしつ: "hard", せんめんじょ: "got" },
  answers: {
    "rice-cooker": [{ ok: true, code: "correct", text: "だいどころに あります" }],
    shoes: [
      { ok: false, code: "particle", text: "げんかんに ぬぎます" },
      { ok: true, code: "correct", text: "げんかんで ぬぎます" },
    ],
    tv: [
      { ok: false, code: "particle", text: "いまに みます" },
      { ok: true, code: "correct", text: "いまで みます" },
    ],
  },
};

export const hasPracticed = (state) =>
  [state.picks, state.cards, state.answers].some((part) => Object.keys(part).length > 0);

export function summarize(state) {
  const questions = Object.values(state.answers);
  const attempts = [...Object.values(state.picks), ...questions];
  const misses = attempts.flat().filter((attempt) => !attempt.ok);
  const patterns = PATTERNS.map((pattern) => {
    const hits = misses.filter((miss) => pattern.codes.includes(miss.code));
    return { ...pattern, count: hits.length, example: hits.at(-1)?.text };
  })
    .filter((pattern) => pattern.count > 0)
    .sort((a, b) => b.count - a.count);

  const wordsGraded = (...grades) =>
    Object.keys(state.cards).filter((kana) => grades.includes(state.cards[kana]));

  const known = PATTERNS.flatMap((pattern) => pattern.codes);

  return {
    patterns,
    otherMisses: misses.filter((miss) => !known.includes(miss.code)).map((miss) => miss.text),
    shakyWords: wordsGraded("forgot", "hard"),
    solidWords: wordsGraded("got"),
    asked: questions.length,
    firstTry: questions.filter((attempts) => attempts[0].ok).length,
  };
}
