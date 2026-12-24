/**
 * The part of the current Lesson 4.2 that teaches に and で, as transcribed from
 * the live course on 22 December 2026. Anything in a `.cut` line is mine.
 */
const ICON = {
  doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>',
  check: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1.500" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M8 8h1M8 12h1M8 16h1M11 8h5M11 12h5M11 16h5" stroke="currentColor" stroke-width="1.800"/></svg>',
};
const COURSE = "JAPAN-051-T002-002: Second-Year Japanese, Part 1 (TL) / Unit 4: The Japanese House / Lesson 4.2: Locate People and Items Within a Japanese Home";

const pageBar = (icon, title) => `<div class="buzz-bar"><i>${icon}</i><div><b>${title}</b><span>${COURSE}</span></div></div>`;
const table = (rows) => `<table lang="ja"><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const player = (name, length) => `<div class="player" aria-hidden="true"><div><i class="pl"></i><i class="st"></i><span class="tr"></span><i class="vol"></i></div><p><span>00:00</span><span>${length}</span></p><strong>${name}</strong></div>`;
const rule = (text) => `<p class="rule">${text}</p>`;
const banner = '<img class="banner" src="/proposal/img/course-banner.jpg" width="1500" height="344" alt="A grey drawing of a Western house with a chimney, and footprints leading to it.">';

const reading = () => `
  ${pageBar(ICON.doc, "Locate People and Items Within a Japanese Home")}
  <div class="light"><div class="page">
    <h1>4.2 Locate People and Items Within a Japanese Home</h1>
    <p class="cut">The page opens with a review of “here”, “there” and “where”. I’ve left that out.</p>
    <h2>Focus Two: Something or Someone Exists in a Place</h2>
    <p>The grammar rules for this are:</p>
    ${rule("subject は + place に + あります。")}
    <p>This phrase identifies the place, marked by the particle に where an inanimate object exists.</p>
    ${rule("subject は + place に + います。")}
    <p>This phrase identifies the place where someone or an animate object exists.</p>
    <p>The key to this sentence pattern is to remember that anytime you use an “existence” verb, either for animate or inanimate objects, the “place of existence” is always followed by the particle に.</p>
    <p>Look at the sentences in English and then at their translations in Japanese. Click the audio icon labeled “Someone/Something Exists” to hear how the native speaker pronounces each sentence. Practice saying each sentence aloud with the audio trying to match your pronunciation to the native speaker. When you’ve gone through the sentences with the audio, cover up the Japanese and look at the English to see if you can say the sentence in Japanese without the help of the Japanese sentence. Work on saying each sentence aloud until you can look at the English and say the Japanese without pausing or looking at the Japanese sentence for help.</p>
    ${player("Someone/Something Exists", "01:35")}
    <p class="tiny">Click here to listen to “Someone/Something Exists” audio<br>© BYU Independent Study</p>
    ${table([["Where does the rice cooker exist?", "すいはんきは どこに ありますか。"], ["The rice cooker is in the kitchen", "すいはんきは だいどころに あります。"]])}
    ${table([["Where is the sofa?", "ソファーは どこに ありますか。"], ["The sofa is in the living room.", "ソファーは いまに あります。"]])}
    ${table([["Where is the table?", "テーブルは どこに ありますか。"], ["The table is in the kitchen.", "テーブルは だいどころに あります。"]])}
    ${table([["The shirt is in the wardrobe.", "シャツは たんすに あります。"], ["The shoes are in the entryway.", "くつは げんかんに あります。"], ["The clothes are in the washing machine.", "ようふくは せんたくきに あります。"]])}
    ${table([["Where is the dog?", "いぬは どこに いますか。"], ["The dog is on the veranda.", "いぬは ベランダに います。"]])}
    ${table([["The pillow is in the closet.", "まくらは おしいれに あります。"], ["The blanket is in the closet.", "もうふは おしいれに あります。"]])}
    ${table([["Where is John?", "ジョンは どこに いますか。"], ["John is in the toilet room.", "ジョンは トイレに います。"]])}
    ${table([["The Japanese style bed is in the bedroom.", "ふとんは しんしつに あります。"], ["The slippers are in the hall.", "スリッパは ろうかに あります。"], ["The television is in the living room.", "テレビは いまに あります。"], ["The Buddhist alter is in the Japanese room.", "ぶつだんは わしつに あります。"]])}
    ${table([["Where is Makiko?", "まきこは どこに いますか。"], ["Makiko is in the kitchen.", "まきこは だいどころに います。"]])}
    <h2>Focus Three: Someone Does Something at a Place</h2>
    <p>The grammar rule for this is:</p>
    ${rule("subject は + place で + verb and conjugation.")}
    <p>The thing to remember with this sentence pattern is that the “place of action” is marked with the particle で. Also, an action verb is used rather than an existence verb. Since an action verb is used in this pattern, you can also add different conjugations to the verbs and expand the meaning of the sentence in regard to location. Practice this focus like you did focus two. Click the audio icon labeled “Doing Something at a Place” and listen to and practice with the native speaker.</p>
    ${player("Doing Something at a Place", "01:31")}
    <p class="tiny">Click here to listen to “Doing Something at a Place” audio<br>© BYU Independent Study</p>
    ${table([["Where do I eat?", "どこで たべますか。"], ["Please eat in the kitchen.", "だいどころで たべてください。"]])}
    ${table([["Where do you do laundry?", "どこで せんたくしますか。"], ["Makiko does laundry in the bathroom.", "まきこは ふろばで せんたくします。"]])}
    <p class="cut">16 more sentences like these follow.</p>
  </div></div>`;

const TOOLS = '<b>B</b><i>i</i><u>U</u><span>Font Family ▾</span><span>A<small>A</small> ▾</span><span>🖍</span><span>≡ ▾</span><span>⋮≡ ▾</span><span>☺</span><span>🔗</span><span>✎</span><span>▣</span><span>▶</span><span>🎙</span><span>±√</span><span>▦</span>';
const QUESTION_TEXT = ["すいはんきは　どこに　ありますか。", "まくらは　どこに　ありますか。", "どこで　ほんを　よみますか。"];

const question = (text, i) => `
  <div class="q"><p lang="ja">${i + 1}. ${text}</p>
    <div class="editor"><div class="tools" aria-hidden="true">${TOOLS}</div><textarea aria-label="Answer to question ${i + 1}" rows="3"></textarea></div></div>`;

const selfCheck = () => `
  ${pageBar(ICON.check, "Self Check 4.2.1")}
  <div class="dark"><div class="col">${banner}
      <h1>Self Check 4.2.1</h1>
      <p>This exercise will help you check your knowledge. Please take it as many times as you need to master the concepts. It will not count toward your course grade, but will help you master the material.</p>
      <p>Note: If there are short-answer or essay questions, your answer will automatically be marked correct regardless of how you respond, so please compare your answer with the feedback to make sure you know the correct answer!</p>
      <p>Click <b>Start</b> to begin.</p><p>This is a great time to practice what you learned in the <span class="cafe">Conversation Café</span>.</p>
    </div>
    <div class="quiz">
      <p class="cut">Try it: type anything in a box below, then submit.</p>
      <p>After practicing the location of objects, you are now ready to answer questions concerning the locations of objects in a house. Look at the floor plan as a reference to the location of items in the home. Read the questions and write your answers in Japanese. For some questions you will need to use logic to answer the questions, because not every vocabulary word is labeled on the floor plan. For example, if the question asks where the blanket is, it is safe to answer that it is in the bedroom or in the closet. You could even be creative and say that it is in the washer or dryer. Whatever the answer is, it must be in the correct sentence pattern and be a logical answer.</p>
      <img class="plan" src="/proposal/img/course-plan.jpg" width="1062" height="584" alt="The course’s floor plan. Rooms are labelled in small dark Japanese text. There is no label for the kitchen.">
      ${QUESTION_TEXT.map(question).join("")}
      <p class="cut">Questions 4 to 13 look the same.</p>
      <div class="submit"><span>Save &amp; exit</span><button type="button">Submit all answers</button></div>
      <p class="result" role="status" hidden></p>
    </div></div>`;

export const lessonHtml = () => reading() + selfCheck();
