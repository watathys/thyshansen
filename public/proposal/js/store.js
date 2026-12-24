/** What the visitor has done in the lesson so far. The tutor's notes read from it. */
const EMPTY = { cards: {}, picks: {}, answers: {} };

export function createStore() {
  let state = EMPTY;
  const listeners = new Set();
  const update = (next) => {
    state = next;
    listeners.forEach((listener) => listener(state));
  };
  return {
    get: () => state,
    reset: () => update(EMPTY),
    subscribe: (listener) => listeners.add(listener),
    gradeCard: (key, grade) => update({ ...state, cards: { ...state.cards, [key]: grade } }),
    /** Adds one checked attempt to `picks` or `answers`, whichever step it came from. */
    addAttempt: (step, id, attempt) =>
      update({
        ...state,
        [step]: { ...state[step], [id]: [...(state[step][id] ?? []), attempt] },
      }),
  };
}
