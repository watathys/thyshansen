/**
 * Reads a student's written answer and says what, exactly, went
 * wrong. Rule-based on purpose: this lesson's pattern (place + particle + verb)
 * is small enough to check with certainty, with no AI guessing involved.
 */
import { ROOMS } from "./lesson-data.js";

const VOWELS = ["a", "i", "u", "e", "o"];
const KANA_ROWS = {
  "": "あいうえお", k: "かきくけこ", g: "がぎぐげご", s: "さしすせそ", z: "ざじずぜぞ",
  t: "たちつてと", d: "だぢづでど", n: "なにぬねの", h: "はひふへほ", b: "ばびぶべぼ",
  p: "ぱぴぷぺぽ", m: "まみむめも", r: "らりるれろ",
};
const Y_ROWS = {
  ky: "き", gy: "ぎ", sh: "し", sy: "し", j: "じ", jy: "じ", zy: "じ", ch: "ち", ty: "ち",
  ny: "に", hy: "ひ", by: "び", py: "ぴ", my: "み", ry: "り",
};

const SYLLABLES = buildSyllables();

function buildSyllables() {
  const table = {
    shi: "し", chi: "ち", tsu: "つ", ji: "じ", fu: "ふ",
    ya: "や", yu: "ゆ", yo: "よ", wa: "わ", wo: "を", "-": "ー",
  };
  for (const [consonant, row] of Object.entries(KANA_ROWS)) {
    [...row].forEach((kana, i) => { table[consonant + VOWELS[i]] = kana; });
  }
  for (const [onset, kana] of Object.entries(Y_ROWS)) {
    table[`${onset}a`] = `${kana}ゃ`;
    table[`${onset}u`] = `${kana}ゅ`;
    table[`${onset}o`] = `${kana}ょ`;
  }
  return table;
}

/**
 * Romaji to hiragana. While typing (`final: false`) an unfinished syllable at
 * the end stays in Latin letters so the next keystroke can complete it.
 */
export function toKana(input, { final = false } = {}) {
  const text = input.toLowerCase();
  let out = "";
  let i = 0;
  while (i < text.length) {
    const match = [3, 2, 1]
      .map((length) => text.slice(i, i + length))
      .find((chunk) => SYLLABLES[chunk]);
    if (match) {
      out += SYLLABLES[match];
      i += match.length;
      continue;
    }
    const [current, next] = [text[i], text[i + 1]];
    if (current === "n" && (next !== undefined ? next !== "y" : final)) {
      // Japanese keyboards type ん as "nn", so a second n adds nothing.
      if (!out.endsWith("ん")) out += "ん";
    } else if (/[a-z]/.test(current) && current === next) {
      out += "っ";
    } else {
      out += current;
    }
    i += 1;
  }
  return out;
}

/** Longest first, so 居間 is read before 居. Covers the kanji a student might type. */
const KANJI = [
  ["押し入れ", "おしいれ"], ["押入れ", "おしいれ"], ["炊飯器", "すいはんき"], ["洗面所", "せんめんじょ"],
  ["風呂場", "ふろば"], ["台所", "だいどころ"], ["玄関", "げんかん"], ["寝室", "しんしつ"],
  ["和室", "わしつ"], ["居間", "いま"], ["押入", "おしいれ"], ["ご飯", "ごはん"], ["御飯", "ごはん"],
  ["今", "いま"], ["犬", "いぬ"], ["靴", "くつ"], ["脱", "ぬ"], ["見", "み"], ["観", "み"], ["寝", "ね"],
  ["有", "あ"], ["居", "い"],
];

const toHiragana = (text) =>
  text.replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));

export function normalize(raw) {
  const kana = toKana(raw.normalize("NFKC"), { final: true });
  const read = KANJI.reduce((text, [kanji, reading]) => text.replaceAll(kanji, reading), kana);
  return toHiragana(read).replace(/[\s。、.,!?「」・~〜]/g, "");
}

const PLACES = ROOMS.map((room) => ({ ...room, key: toHiragana(room.kana) }));

/** The last room named in the answer. います and いません are verbs, not いま. */
function findPlace(text) {
  return PLACES
    .map((room) => {
      const pattern = room.key === "いま" ? /いま(?!す|せ|し)/g : new RegExp(room.key, "g");
      const last = [...text.matchAll(pattern)].at(-1);
      return last && { ...room, end: last.index + room.key.length };
    })
    .filter(Boolean)
    .sort((a, b) => b.end - a.end)[0];
}

const miss = (code, message) => ({ ok: false, code, message });

const PARTICLE_REASON = {
  に: (spec) => `${spec.subject} is just there. No action, so pin the place with [に].`,
  で: (spec) => `${spec.subject} is an action, so the place is a stage. Mark it with [で].`,
};

function checkParticle(spec, rest) {
  if (rest.startsWith(spec.particle)) return null;
  const used = ["に", "で", "が", "は", "を"].find((particle) => rest.startsWith(particle));
  if (!used) {
    return miss("particle-missing", `Right word. It needs a particle after it. ${PARTICLE_REASON[spec.particle](spec)}`);
  }
  const shown = used === "に" || used === "で" ? `[${used}]` : used;
  return miss("particle", `Right word, but you used ${shown}. ${PARTICLE_REASON[spec.particle](spec)}`);
}

const endsWithForm = (verb, forms) =>
  new RegExp(`(${forms.join("|")})(んです)?(よね|よ|ね)?$`).test(verb);

function checkVerb(spec, verb) {
  const target = spec.verb.present[0];
  if (/(ません|ませんでした|ない|なかった)(です)?(よね|よ|ね)?$/.test(verb)) {
    return miss("negative", `Right place, but that says it isn’t so. End with ${target}.`);
  }
  if (/か$/.test(verb)) {
    return miss("question", `That asks the question back. To answer it, drop か and end with ${target}.`);
  }
  if (endsWithForm(verb, spec.verb.present)) return null;
  if (endsWithForm(verb, spec.verb.past)) {
    return miss("tense", `Nearly there. The question is about now, so end with ${target}.`);
  }
  if (spec.kind === "living" && /あ(ります|りました|る|った)$/.test(verb)) {
    return miss("living", `あります is for objects. ${spec.subject} is alive, so use います.`);
  }
  if (spec.kind === "thing" && /い(ます|ました|る|た)$/.test(verb)) {
    return miss("living", `います is for people and animals. ${spec.subject} is an object, so use あります.`);
  }
  return miss("verb", `Good so far. Finish the sentence with ${target}.`);
}

/** Steps over "の中", "のベッド" and so on: 台所の中に is just a more exact 台所に. */
const skipDetail = (rest) => rest.replace(/^の[^にでがはを]{1,4}(?=[にで])/, "");

/** @returns {{ok: boolean, code: string, message: string}} `[に]`/`[で]` in messages are drawn as particles. */
export function checkAnswer(spec, raw) {
  const text = normalize(raw);
  if (!text) return miss("empty", "Type an answer, or tap one of the suggestions.");

  const found = findPlace(text);
  if (!found) {
    return miss("no-place", `I can’t find a room in that answer. Start with the place. ${spec.where}`);
  }
  if (found.key !== toHiragana(spec.place)) {
    return miss("place", `${found.kana} is the ${found.en}. ${spec.where}`);
  }

  const rest = skipDetail(text.slice(found.end));
  if (/^(です|でした)/.test(rest)) {
    return miss("short", `That sounds natural in conversation. This lesson practices the full sentence, so finish it with [${spec.particle}] and a verb.`);
  }
  return (
    checkParticle(spec, rest) ??
    checkVerb(spec, rest.slice(1)) ?? { ok: true, code: "correct", message: "" }
  );
}
