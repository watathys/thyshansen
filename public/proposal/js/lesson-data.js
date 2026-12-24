/**
 * Everything the rebuilt Lesson 4.2 teaches. Vocabulary, sentences and
 * questions come from JAPAN 051 Unit 4; edit copy here, not in the step files.
 * `voice` names a recording listed in lines.js.
 */

/** What the page before the lesson says. */
export const LESSON = {
  unit: "Unit 4",
  title: "The Japanese House",
  number: "4.2",
  goal: "Today we’ll explore a Japanese house and learn its rooms. We’ll also go over [に] (ni) and [で] (de), two small words that say where things are and where things happen.",
};

export const ROOMS = [
  { id: "shinshitsu", kana: "しんしつ", en: "bedroom" },
  { id: "washitsu", kana: "わしつ", en: "Japanese-style room" },
  { id: "oshiire", kana: "おしいれ", en: "closet" },
  { id: "veranda", kana: "ベランダ", en: "veranda" },
  { id: "genkan", kana: "げんかん", en: "entryway" },
  { id: "ima", kana: "いま", en: "living room" },
  { id: "daidokoro", kana: "だいどころ", en: "kitchen" },
  { id: "senmenjo", kana: "せんめんじょ", en: "washroom" },
  { id: "furoba", kana: "ふろば", en: "bathroom" },
];

/**
 * The animated story, one shot at a time. In every `scene`, `room` is where the
 * camera goes, `cast` is who is there and `mark` is the に or で that lands.
 * `[に]` and `[で]` are drawn as coloured particles.
 */
export const STORY = [
  { voice: "story-house", jp: "これは くまさんの いえです。", en: "This is the bears’ house.", scene: { room: "wide", cast: "home" } },
  { voice: "story-shoes", jp: "ゴルディロックスは げんかん[で] くつを ぬぎました。", en: "Goldilocks took off her shoes in the entryway.", scene: { room: "genkan", cast: "arrive" } },
  { voice: "story-food", jp: "だいどころ[に] ごはんが ありました。", en: "There was rice in the kitchen.", scene: { room: "daidokoro", cast: "look" } },
  { voice: "story-eat", jp: "だいどころ[で] ごはんを たべました。", en: "She ate the rice in the kitchen.", scene: { room: "daidokoro", cast: "eat" } },
  { voice: "story-sleep", jp: "しんしつ[で] ねました。", en: "She slept in the bedroom.", scene: { room: "shinshitsu", cast: "sleep" } },
  { voice: "story-surprise", jp: "くまさんは びっくりしました！", en: "The bears were very surprised!", scene: { room: "shinshitsu", cast: "surprise" } },
];

/** The lesson's one idea, shown twice in the same kitchen. */
export const IDEA = [
  { particle: "に", romaji: "ni", title: "where something is", voice: "story-food", jp: "だいどころ[に] ごはんが ありました。", en: "There was rice in the kitchen.", note: "The kitchen is a pin on a map.", scene: { room: "daidokoro", cast: "look", mark: "food" } },
  { particle: "で", romaji: "de", title: "where something happens", voice: "story-eat", jp: "だいどころ[で] ごはんを たべました。", en: "She ate the rice in the kitchen.", note: "The kitchen is a stage.", scene: { room: "daidokoro", cast: "eat", mark: "kitchen" } },
];

/** Quick に or で choices, from the course's own example sentences. */
export const PICKS = [
  { id: "brush", voice: "pick-brush", before: "せんめんじょ", after: "はを みがきます。", answer: "で", en: "The cub brushes its teeth at the sink.", why: "Brushing is an action, so the washroom is a stage. It takes [で].", scene: { room: "senmenjo", cast: "brush", mark: "sink" } },
  { id: "cooker", voice: "pick-cooker", before: "すいはんきは だいどころ", after: "あります。", answer: "に", en: "The rice cooker is in the kitchen.", why: "The rice cooker is only sitting there, so pin the place with [に].", scene: { room: "daidokoro", cast: "none", mark: "cooker" } },
  { id: "dog", voice: "pick-dog", before: "いぬは ベランダ", after: "います。", answer: "に", en: "The dog is on the veranda.", why: "The sentence only says where the dog is, so pin the place with [に].", scene: { room: "veranda", cast: "none", mark: "dog" } },
  { id: "tv", voice: "pick-tv", before: "いま", after: "テレビを みます。", answer: "で", en: "The cub watches TV in the living room.", why: "Watching is an action, so the living room is a stage. It takes [で].", scene: { room: "ima", cast: "tv", mark: "living" } },
];

/** Word cards for the flashcard deck: this lesson's rooms. */
export const CARDS = [
  { room: "genkan", en: "entryway", kana: "げんかん", romaji: "genkan", kanji: "玄関", hint: "Picture a big can by the front door, full of umbrellas: gen-KAN." },
  { room: "daidokoro", en: "kitchen", kana: "だいどころ", romaji: "daidokoro", kanji: "台所", hint: "だい is a stand or counter, ところ is a place. The counter place." },
  { room: "shinshitsu", en: "bedroom", kana: "しんしつ", romaji: "shinshitsu", kanji: "寝室", hint: "しん is sleep, しつ is room. Sleep room." },
  { room: "washitsu", en: "Japanese-style room", kana: "わしつ", romaji: "washitsu", kanji: "和室", hint: "しつ again, so it’s a room. わ means Japanese, as in わしょく, Japanese food." },
  { room: "oshiire", en: "closet", kana: "おしいれ", romaji: "oshiire", kanji: "押し入れ", hint: "おし is push, いれ is put in. You push the futon in every morning." },
  { room: "ima", en: "living room", kana: "いま", romaji: "ima", kanji: "居間", hint: "It’s spelled like いま, “now”. The living room is where everyone is right now." },
  { room: "senmenjo", en: "washroom", kana: "せんめんじょ", romaji: "senmenjo", kanji: "洗面所", hint: "せん is wash, めん is face, じょ is place. The face-washing place." },
  { room: "furoba", en: "bathroom", kana: "ふろば", romaji: "furoba", kanji: "風呂場", hint: "ふろ is bath and ば is place, as in ばしょ. The bath place." },
  { room: "veranda", en: "veranda", kana: "ベランダ", romaji: "beranda", kanji: "ベランダ", hint: "It’s the English word in a Japanese accent. V becomes B." },
];

/** Whole verb forms, polite first. An answer has to end in one of these. */
const THING = { present: ["あります", "ある"], past: ["ありました", "あった"] };
const LIVING = { present: ["います", "いる"], past: ["いました", "いた"] };
const TAKE_OFF = {
  present: ["ぬぎます", "ぬぐ", "ぬいでいます", "ぬいでいる", "ぬいでる"],
  past: ["ぬぎました", "ぬいだ", "ぬいでいました", "ぬいでいた"],
};
const WATCH = {
  present: ["みます", "みる", "みています", "みている", "みてる"],
  past: ["みました", "みた", "みていました", "みていた"],
};

/** Self Check 4.2.1's own questions, with answers that can now be checked. */
export const QUESTIONS = [
  {
    id: "rice-cooker",
    jp: "すいはんきは どこに ありますか。",
    romaji: "suihanki wa doko ni arimasu ka",
    voice: "ask-cooker",
    answerVoice: "answer-cooker",
    scene: { room: "daidokoro", cast: "none", mark: "cooker" },
    en: "Where is the rice cooker?",
    model: "だいどころに あります",
    spec: {
      kind: "thing",
      subject: "The rice cooker",
      place: "だいどころ",
      particle: "に",
      verb: THING,
      where: "The rice cooker is on the counter, by the fridge.",
    },
    options: [
      { text: "だいどころで あります", romaji: "daidokoro de arimasu", ok: false },
      { text: "だいどころに います", romaji: "daidokoro ni imasu", ok: false },
      { text: "だいどころに あります", romaji: "daidokoro ni arimasu", ok: true },
    ],
  },
  {
    id: "dog",
    jp: "いぬは どこに いますか。",
    romaji: "inu wa doko ni imasu ka",
    voice: "ask-dog",
    answerVoice: "answer-dog",
    scene: { room: "veranda", cast: "none", mark: "dog" },
    en: "Where is the dog?",
    model: "ベランダに います",
    spec: {
      kind: "living",
      subject: "The dog",
      place: "ベランダ",
      particle: "に",
      verb: LIVING,
      where: "The dog is outside, upstairs.",
    },
    options: [
      { text: "ベランダに あります", romaji: "beranda ni arimasu", ok: false },
      { text: "ベランダに います", romaji: "beranda ni imasu", ok: true },
      { text: "わしつに います", romaji: "washitsu ni imasu", ok: false },
    ],
  },
  {
    id: "shoes",
    jp: "どこで くつを ぬぎますか。",
    romaji: "doko de kutsu o nugimasu ka",
    voice: "ask-shoes",
    answerVoice: "answer-shoes",
    scene: { room: "genkan", cast: "arrive", mark: "genkan" },
    en: "Where do you take off your shoes?",
    model: "げんかんで ぬぎます",
    spec: {
      kind: "action",
      subject: "Taking off shoes",
      place: "げんかん",
      particle: "で",
      verb: TAKE_OFF,
      where: "Look for the shoes by the front door.",
    },
    options: [
      { text: "げんかんに ぬぎます", romaji: "genkan ni nugimasu", ok: false },
      { text: "げんかんで ぬぎます", romaji: "genkan de nugimasu", ok: true },
      { text: "げんかんで あります", romaji: "genkan de arimasu", ok: false },
    ],
  },
  {
    id: "tv",
    jp: "どこで テレビを みますか。",
    romaji: "doko de terebi o mimasu ka",
    voice: "ask-tv",
    answerVoice: "answer-tv",
    scene: { room: "ima", cast: "tv", mark: "living" },
    en: "Where do you watch TV?",
    model: "いまで みます",
    spec: {
      kind: "action",
      subject: "Watching TV",
      place: "いま",
      particle: "で",
      verb: WATCH,
      where: "Find the sofa.",
    },
    options: [
      { text: "いまで みます", romaji: "ima de mimasu", ok: true },
      { text: "いまに みます", romaji: "ima ni mimasu", ok: false },
      { text: "しんしつで みます", romaji: "shinshitsu de mimasu", ok: false },
    ],
  },
];

/**
 * Sentence cards for the flashcard deck, so the grammar comes back and not only
 * the words. `from` lists the lesson steps that test the same sentence.
 */
export const SENTENCES = [
  { pick: "cooker", from: [["picks", "cooker"], ["answers", "rice-cooker"]] },
  { pick: "tv", from: [["picks", "tv"], ["answers", "tv"]] },
  { pick: "dog", from: [["picks", "dog"], ["answers", "dog"]] },
  { pick: "brush", from: [["picks", "brush"]] },
].map(({ pick, from }) => ({ ...PICKS.find(({ id }) => id === pick), from }));
