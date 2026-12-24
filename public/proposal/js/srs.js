/**
 * A small spaced-repetition scheduler: each successful review pushes the next
 * one further away. The pilot would use a full algorithm; the shape is the same.
 */
const FIRST_GAP = { forgot: 0, hard: 1, got: 4 };
const GROWTH = { forgot: 2.2, hard: 2.2, got: 2.5 };

export const GRADES = [
  { id: "forgot", label: "Forgot", next: "today" },
  { id: "hard", label: "Hard", next: "tomorrow" },
  { id: "got", label: "Got it", next: "in 4 days" },
];

/** Days from today on which a word returns, if every later review goes well. */
export function reviewDays(grade, horizon) {
  const days = [];
  let gap = FIRST_GAP[grade];
  let day = gap;
  while (day <= horizon) {
    days.push(day);
    gap = gap === 0 ? 1 : Math.round(gap * GROWTH[grade]);
    day += gap;
  }
  return days;
}
