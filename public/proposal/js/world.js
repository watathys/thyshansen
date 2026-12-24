/**
 * The illustrated house the lesson happens in: one SVG, a camera that glides
 * between rooms, lights that follow the lesson, and markers for に and で.
 */
import { ROOMS } from "./lesson-data.js";
import { downstairs, frame, landscape, roof, upstairs } from "./rooms.js";
import { castSvg } from "./cast.js";
import { frameBox } from "./camera.js";
import { prefersReducedMotion } from "./dom.js";

const ROOM_BOX = {
  shinshitsu: [110, 214, 318, 210], washitsu: [432, 214, 296, 210], oshiire: [732, 214, 120, 210],
  veranda: [856, 214, 234, 210], genkan: [110, 436, 178, 220], ima: [292, 436, 296, 220],
  daidokoro: [592, 436, 214, 220], senmenjo: [810, 436, 148, 220], furoba: [962, 436, 128, 220],
};
const HOUSE_BOX = [40, 40, 1120, 650];
const WIDE_BOX = [-50, -40, 1300, 760];
/** Views with no room in them, cropped the same way on any screen shape: open sky, and sky over the roof. */
const SKY_VIEWS = { sky: { centerX: 600, top: -980, height: 640 }, above: { centerX: 600, top: -720, height: 880 } };
const ROOM_MARGIN = 26;
const PAN_MS = 1500;
const REFRAME_MS = 600;
const EDGE = 20;
/** Below this width the whole house is too small to read, so `near` shows part of it. */
const NARROW_SCREEN = 700;
const NEAR_WIDTH = 470;

/** Where each marker lands: a pin on a thing, or a light on an action. */
const PINS = { cooker: [649, 530], food: [744, 588], dog: [946, 346] };
const STAGES = { genkan: [206, 640, 200], kitchen: [652, 656, 214], sink: [866, 656, 214], living: [388, 646, 206], bedroom: [310, 424, 206] };

const pin = ([id, [x, y]]) => `
  <g class="mark" data-mark="${id}" transform="translate(${x} ${y})"><g class="mark-body pin">
    <path d="M0 0C-8-18-27-26-27-48a27 27 0 0 1 54 0C27-26 8-18 0 0Z" fill="#2f63d8" stroke="#fff" stroke-width="4"/>
    <text y="-38" text-anchor="middle" fill="#fff" font-size="27" font-weight="700">に</text></g></g>`;

const stage = ([id, [x, y, height]]) => `
  <g class="mark" data-mark="${id}" transform="translate(${x} ${y})"><g class="mark-body stage">
    <path d="M-20 ${-height}h40L68 0h-136z" fill="url(#beam)" opacity=".42"/><ellipse rx="68" ry="9" fill="#ffe08a" opacity=".85"/>
    <g transform="translate(46 ${-height + 34})"><circle r="25" fill="#d9482b" stroke="#fff" stroke-width="4"/><text y="10" text-anchor="middle" fill="#fff" font-size="27" font-weight="700">で</text></g></g></g>`;

const rect = ([x, y, width, height], attributes) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" ${attributes}/>`;

function label({ id, kana }) {
  const [x, y] = ROOM_BOX[id];
  const width = [...kana].length * 20 + 18;
  return `<g transform="translate(${x + 8} ${y + 8})"><rect width="${width}" height="33" rx="9" fill="#fff9ec"/><text x="${width / 2}" y="23.500" text-anchor="middle" font-size="19" font-weight="700" fill="#1c2440">${kana}</text></g>`;
}

const insideHouse = () => `
  ${upstairs}${downstairs}
  <g class="shades">${ROOMS.map(({ id }) => rect(ROOM_BOX[id], `data-shade="${id}" fill="#0a1330"`)).join("")}</g>`;

const wrap = (inner, attributes) => `<svg xmlns="http://www.w3.org/2000/svg" ${attributes}>${inner}</svg>`;

/** One room on its own, for the front of a flashcard. */
export function roomPicture(roomId, title) {
  const [x, y, width, height] = ROOM_BOX[roomId];
  // Square-ish rooms get a little of their neighbours so every card is the same shape.
  const viewWidth = Math.max(width, height * 1.6);
  const view = [x + width / 2 - viewWidth / 2, y, viewWidth, height];
  const others = ROOMS.filter(({ id }) => id !== roomId);
  return wrap(
    `${upstairs}${downstairs}${frame}${others.map(({ id }) => rect(ROOM_BOX[id], 'fill="#0a1330" opacity=".78"')).join("")}`,
    `class="room-picture" viewBox="${view.join(" ")}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${title}"`,
  );
}

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const pad = ([x, y, width, height], margin) => [x - margin, y - margin, width + margin * 2, height + margin * 2];
function nearBox(roomId) {
  const [x, y, width, height] = ROOM_BOX[roomId];
  const left = Math.min(Math.max(x + width / 2 - NEAR_WIDTH / 2, 100), 1100 - NEAR_WIDTH);
  return [left, y - 8, NEAR_WIDTH, height + 16];
}
const boxFor = (target) => ({ house: HOUSE_BOX, wide: WIDE_BOX })[target] ?? pad(ROOM_BOX[target], ROOM_MARGIN);

/** @param {() => {x:number,y:number,width:number,height:number}} getSafeArea screen area left free by the interface */
export function createWorld(root, getSafeArea) {
  root.innerHTML = wrap(
    `${landscape}${roof}${insideHouse()}
     <g class="cast">${castSvg}</g>${frame}
     <g class="labels">${ROOMS.map(label).join("")}</g>
     <g class="hits">${ROOMS.map(({ id, en }) => rect(ROOM_BOX[id], `class="room-hit" data-room="${id}" fill="transparent" aria-label="${en}"`)).join("")}</g>
     <g class="marks">${Object.entries(PINS).map(pin).join("")}${Object.entries(STAGES).map(stage).join("")}</g>`,
    'class="world-svg" preserveAspectRatio="none" role="img" aria-label="A Japanese house at dusk, cut away so every room shows"',
  );
  const svg = root.querySelector("svg");
  let target = "wide";
  let nearRoom = null;
  let camera = null;
  let run = 0;
  let arrivesAt = 0;

  const destination = () => {
    const screen = { width: root.clientWidth, height: root.clientHeight };
    const sky = SKY_VIEWS[target];
    if (sky) {
      const width = (sky.height * screen.width) / screen.height;
      return [sky.centerX - width / 2, sky.top, width, sky.height];
    }
    const free = getSafeArea();
    const safe = { x: free.x + EDGE, y: free.y + EDGE, width: Math.max(free.width - EDGE * 2, 80), height: Math.max(free.height - EDGE * 2, 80) };
    const isPartial = nearRoom && screen.width < NARROW_SCREEN;
    return frameBox(isPartial ? nearBox(nearRoom) : boxFor(target), screen, safe);
  };
  const apply = (view) => {
    camera = view;
    svg.setAttribute("viewBox", view.map((n) => n.toFixed(2)).join(" "));
  };

  /** @param {string} next a room id, "house", "wide", "sky" or "above" */
  function look(next, { ms = PAN_MS, near = null } = {}) {
    target = next;
    nearRoom = near;
    run += 1;
    const id = run;
    const from = camera;
    const to = destination();
    if (!from || ms === 0 || prefersReducedMotion()) {
      apply(to);
      return;
    }
    const start = performance.now();
    arrivesAt = start + ms;
    const step = (now) => {
      if (id !== run) return;
      const t = ease(Math.min((now - start) / ms, 1));
      apply(from.map((value, i) => value + (to[i] - value) * t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const setOn = (selector, isOn) =>
    svg.querySelectorAll(selector).forEach((node) => node.classList.toggle("on", isOn(node)));

  const observer = new ResizeObserver(() => look(target, { ms: 0, near: nearRoom }));
  observer.observe(root);

  return {
    look,
    /** Aims again after a panel has changed size, without rushing a glide in progress. */
    reframe: () => look(target, { ms: Math.max(REFRAME_MS, arrivesAt - performance.now()), near: nearRoom }),
    /** Lights one room, a list of rooms, or `"all"`. */
    light: (rooms) => setOn("[data-shade]", (node) => rooms !== "all" && ![rooms].flat().includes(node.dataset.shade)),
    cast: (name) => setOn(".scene", (node) => node.dataset.scene === name),
    mark: (...ids) => setOn(".mark", (node) => ids.includes(node.dataset.mark)),
    labels: (isShown) => svg.querySelector(".labels").classList.toggle("on", isShown),
    /** While a handler is set, rooms can be clicked. */
    onRoom: (handler) => {
      svg.querySelector(".hits").classList.toggle("on", Boolean(handler));
      svg.querySelector(".hits").onclick = handler && ((event) => handler(event.target.dataset.room));
    },
  };
}
