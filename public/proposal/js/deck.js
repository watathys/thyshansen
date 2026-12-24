/** Decides which flashcards a student gets today, and in what order. */
import { CARDS, QUESTIONS, SENTENCES } from "./lesson-data.js";

/** With nothing missed, the deck still opens with one に sentence and one で sentence. */
const STARTER_SENTENCES = SENTENCES.slice(0, 2);

const wasMissed = (attempts) => Boolean(attempts?.some((attempt) => !attempt.ok));

/** Whatever the student got wrong leads the deck. Within that, grammar comes before words. */
export function buildDeck(state) {
  const missedRooms = QUESTIONS.filter(({ id }) => wasMissed(state.answers[id])).map(({ scene }) => scene.room);
  const missedSentences = SENTENCES.filter(({ from }) => from.some(([step, id]) => wasMissed(state[step][id])));
  const sentences = missedSentences.length ? missedSentences : STARTER_SENTENCES;
  const cards = [
    ...sentences.map((sentence) => ({ kind: "sentence", isMissed: missedSentences.includes(sentence), item: sentence })),
    ...CARDS.map((word) => ({ kind: "word", isMissed: missedRooms.includes(word.room), item: word })),
  ];
  return [...cards.filter((card) => card.isMissed), ...cards.filter((card) => !card.isMissed)];
}
