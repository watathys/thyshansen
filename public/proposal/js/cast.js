/**
 * Who is in the house. Each scene is a group that world.js shows or hides.
 * Characters are drawn with their feet at 0,0.
 */

const at = (x, y, body, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`;

const goldiHead = (face) => `
  <path d="M-33-86q-10-54 33-56 43 2 33 56 2 16-10 18h-46q-12-2-10-18z" fill="#e8a72c"/>
  <circle cx="-29" cy="-74" r="10" fill="#f4bd45"/><circle cx="29" cy="-74" r="10" fill="#f4bd45"/>
  <circle cy="-104" r="22" fill="#fbd9b8"/>
  <path d="M-23-104q2-26 23-26t23 26q-18-2-26-14-6 12-20 14z" fill="#f4bd45"/>
  <path d="M0-138l-17-10v18zM0-138l17-10v18z" fill="#d9482b"/><circle cy="-138" r="4.500" fill="#b5341c"/>
  <circle cx="-14" cy="-95" r="4.500" fill="#f2a28a" opacity=".7"/><circle cx="14" cy="-95" r="4.500" fill="#f2a28a" opacity=".7"/>${face}`;

const AWAKE = `<circle cx="-8" cy="-102" r="2.800" fill="#1c2440"/><circle cx="8" cy="-102" r="2.800" fill="#1c2440"/><path d="M-5-92q5 5 10 0" stroke="#1c2440" stroke-width="2.200" stroke-linecap="round" fill="none"/>`;
const EATING = `<path d="M-11-102q3-4 6 0M5-102q3-4 6 0" stroke="#1c2440" stroke-width="2.200" stroke-linecap="round" fill="none"/><ellipse class="chew" cy="-91" rx="4.500" ry="3.500" fill="#b5341c"/>`;

const goldiBody = `
  <path d="M-8-32v28M8-32v28" stroke="#fbd9b8" stroke-width="8" stroke-linecap="round"/>
  <path d="M0-82q-16 2-19 20l-9 36q28 10 56 0l-9-36q-3-18-19-20z" fill="#5fa8dc"/><path d="M-10-60h20l4 33q-14 4-28 0z" fill="#fff"/>`;

const SHOE = `<path d="M-6 0v-9h7q9 3 10 9z" fill="#d9482b"/>`;

const goldi = ({ face = AWAKE, arms, shoes = "" }) => `${goldiBody}${shoes}${goldiHead(face)}${arms}`;

const ARMS_DOWN = `<path d="M-15-68q-12 12-13 26M15-68q12 12 13 26" stroke="#fbd9b8" stroke-width="7" stroke-linecap="round" fill="none"/>`;
const ARMS_SPOON = `<path d="M-15-68q-10 12-4 24" stroke="#fbd9b8" stroke-width="7" stroke-linecap="round" fill="none"/>
  <g class="spoon"><path d="M15-68q24 6 18-18" stroke="#fbd9b8" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M34-86l-18-5" stroke="#8a93ad" stroke-width="4" stroke-linecap="round"/><ellipse cx="13" cy="-92" rx="6" ry="4" fill="#8a93ad"/></g>`;

const BEAR_EYES = `<circle cx="-11" cy="-112" r="3.200" fill="#1c1420"/><circle cx="11" cy="-112" r="3.200" fill="#1c1420"/>`;
const BEAR_WIDE = `<circle cx="-11" cy="-114" r="7" fill="#fff"/><circle cx="11" cy="-114" r="7" fill="#fff"/><circle cx="-10" cy="-113" r="3" fill="#1c1420"/><circle cx="12" cy="-113" r="3" fill="#1c1420"/>`;
const BEAR_ARMS = `<path d="M-24-66q-14 12-14 28M24-66q14 12 14 28" stroke-width="13" stroke-linecap="round" fill="none"/>`;
const BEAR_ARMS_UP = `<path d="M-24-66q-20-4-20-26M24-66q20-4 20-26" stroke-width="13" stroke-linecap="round" fill="none"/>`;
const BEAR_BRUSH = `<path d="M-24-66q-14 12-14 28" stroke-width="13" stroke-linecap="round" fill="none"/>
  <g class="brush"><path d="M24-66q20 0 8-28" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M38-96H6" stroke="#3b6fe0" stroke-width="5" stroke-linecap="round"/><path d="M6-99v7" stroke="#fff" stroke-width="8"/></g>`;

function bear({ fur, dark, top, surprised = false, arms = surprised ? BEAR_ARMS_UP : BEAR_ARMS }) {
  return `
    <path d="M-13-26V-6M13-26V-6" stroke="${fur}" stroke-width="18" stroke-linecap="round"/>
    <path d="M0-86q-30 4-31 40 0 30 31 30t31-30Q30-82 0-86z" fill="${top}"/>
    <g stroke="${fur}">${arms}</g>
    <circle cx="-25" cy="-140" r="12" fill="${fur}"/><circle cx="25" cy="-140" r="12" fill="${fur}"/><circle cx="-25" cy="-140" r="6" fill="${dark}"/><circle cx="25" cy="-140" r="6" fill="${dark}"/>
    <ellipse cy="-113" rx="34" ry="31" fill="${fur}"/><ellipse cy="-101" rx="16" ry="12" fill="#f3dcbd"/><ellipse cy="-107" rx="6" ry="4" fill="#1c1420"/>
    ${surprised ? BEAR_WIDE : BEAR_EYES}
    ${surprised ? `<ellipse cy="-96" rx="4" ry="5" fill="#8d2a1c"/>` : `<path d="M-6-98q6 5 12 0" stroke="#1c1420" stroke-width="2.200" stroke-linecap="round" fill="none"/>`}`;
}

const PAPA = { fur: "#8a5a36", dark: "#5f3b21", top: "#2f5fae" };
const MAMA = { fur: "#a8713f", dark: "#74491f", top: "#d9482b" };
const BABY = { fur: "#c08a55", dark: "#8a5a2c", top: "#f0b53a" };

const goldiAsleep = `
  <g transform="translate(236 399) rotate(-90) scale(.84) translate(0 104)">${goldiHead(`<path d="M-12-101q4 4 8 0M4-101q4 4 8 0" stroke="#1c2440" stroke-width="2.200" stroke-linecap="round" fill="none"/>`)}</g>
  <path d="M256 422v-14q0-24 24-24h114q18 0 18 18v20z" fill="#5878b4" class="breathe"/><path d="M256 422v-14q0-24 24-24h16v38z" fill="#c9d5ec" class="breathe"/>
  <g class="zzz" fill="#1c2440" font-weight="700"><text x="262" y="366" font-size="17">z</text><text x="276" y="346" font-size="22">z</text><text x="294" y="322" font-size="28">z</text></g>`;

const SCENES = {
  home: at(866, 654, bear({ ...BABY, arms: BEAR_BRUSH }), 0.78) + at(386, 648, bear(PAPA), 0.95) + at(644, 656, bear(MAMA), 0.9),
  brush: at(866, 654, bear({ ...BABY, arms: BEAR_BRUSH }), 0.82),
  tv: at(388, 616, bear(BABY), 0.78),
  arrive: `<g class="walk-in">${at(222, 638, `<g class="shoe-off">${at(-8, 0, SHOE)}${at(9, 0, SHOE)}</g>${goldi({ arms: ARMS_DOWN })}`)}</g>`,
  look: at(634, 656, goldi({ arms: ARMS_DOWN })),
  eat: at(652, 656, goldi({ face: EATING, arms: ARMS_SPOON })),
  sleep: goldiAsleep,
  surprise: `${goldiAsleep}<g class="hop">${at(150, 424, bear({ ...PAPA, surprised: true }), 0.98)}</g><g class="hop late">${at(196, 424, bear({ ...BABY, surprised: true }), 0.6)}</g><g class="hop later">${at(394, 424, bear({ ...MAMA, surprised: true }), 0.86)}</g>`,
};

export const castSvg = Object.entries(SCENES)
  .map(([name, body]) => `<g class="scene" data-scene="${name}">${body}</g>`)
  .join("");
