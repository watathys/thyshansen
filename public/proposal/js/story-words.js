/**
 * What each word in the story means, or for small grammar words, why it's there.
 * One list per line of STORY, in the order the words are said.
 */
const word = (text, romaji, meaning, note = "") => ({ text, romaji, meaning, note });

const TOPIC_NOTE = "It’s written with the letter for “ha”, but said “wa”.";
const topic = (who) => word("は", "wa", `Marks what the sentence is about: ${who}.`, TOPIC_NOTE);
const object = (what) => word("を", "o", `Marks what the action is done to: ${what}.`);

export const STORY_WORDS = {
  "story-house": [
    word("これ", "kore", "this"),
    topic("this"),
    word("くまさん", "kuma-san", "bear", "くま is bear. さん is a polite ending, like Mr. or Ms."),
    word("の", "no", "Shows who something belongs to, like ’s in English.", "くまさんの いえ is “the bears’ house”."),
    word("いえ", "ie", "house"),
    word("です", "desu", "is", "Japanese puts it at the end of the sentence."),
  ],
  "story-shoes": [
    word("ゴルディロックス", "gorudirokkusu", "Goldilocks", "Names from other languages are written in katakana, a separate set of letters."),
    topic("Goldilocks"),
    word("げんかん", "genkan", "entryway", "It’s where you take off your shoes before going into a Japanese house."),
    word("で", "de", "Marks the place where something happens.", "She takes off her shoes here, so the entryway gets で."),
    word("くつ", "kutsu", "shoes"),
    object("the shoes"),
    word("ぬぎました", "nugimashita", "took off", "The ending ました means it already happened."),
  ],
  "story-food": [
    word("だいどころ", "daidokoro", "kitchen"),
    word("に", "ni", "Marks the place where something is.", "The rice is just sitting there. Nothing is happening, so the kitchen gets に."),
    word("ごはん", "gohan", "rice", "It can also mean a meal."),
    word("が", "ga", "Points out what was there: the rice."),
    word("ありました", "arimashita", "there was", "Used for things that aren’t alive. The ending ました means it’s in the past."),
  ],
  "story-eat": [
    word("だいどころ", "daidokoro", "kitchen"),
    word("で", "de", "Marks the place where something happens.", "It’s the same kitchen, but now she’s eating in it, so it gets で."),
    word("ごはん", "gohan", "rice", "It can also mean a meal."),
    object("the rice"),
    word("たべました", "tabemashita", "ate", "The ending ました means it already happened."),
  ],
  "story-sleep": [
    word("しんしつ", "shinshitsu", "bedroom"),
    word("で", "de", "Marks the place where something happens.", "Sleeping counts as something she does, so the bedroom gets で."),
    word("ねました", "nemashita", "slept", "The ending ました means it already happened."),
  ],
  "story-surprise": [
    word("くまさん", "kuma-san", "the bears", "Japanese usually uses the same word for one bear or three."),
    topic("the bears"),
    word("びっくりしました", "bikkuri shimashita", "were surprised", "The ending ました means it already happened."),
  ],
};

/**
 * Splits a story line into phrases that shouldn't break across lines, each a
 * list of words and leftover punctuation: `{ word, index }` or `{ text }`.
 */
export function toPhrases(line, words) {
  let next = 0;
  return line.replace(/[[\]]/g, "").split(" ").map((phrase) => {
    const parts = [];
    let rest = phrase;
    while (rest) {
      const candidate = words[next];
      if (candidate && rest.startsWith(candidate.text)) {
        parts.push({ word: candidate, index: next });
        rest = rest.slice(candidate.text.length);
        next += 1;
      } else {
        parts.push({ text: rest[0] });
        rest = rest.slice(1);
      }
    }
    return parts;
  });
}
