/**
 * Geometry of the hero's 3D media column, modelled on a WebGL scene:
 * a perspective camera (narrow FOV, far back) looking at one rigid column of
 * landscape cards that is posed with a translate + Z/Y/X rotation.
 *
 * Every value here is expressed in that scene's "world units" and converted
 * to CSS pixels from the stage's measured size, so the CSS 3D render matches
 * the scene at any viewport size. Rotations are given in the scene's y-up
 * convention and flipped for CSS's y-down axes in `toCssPose`.
 */

/** Camera vertical field of view, in degrees. */
const CAMERA_FOV = 15;
/** Camera distance from the z = 0 plane, in world units. */
const CAMERA_DISTANCE = 15.8;
/** Visible world height at z = 0. */
const VIEW_HEIGHT_UNITS =
  2 * Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180) * CAMERA_DISTANCE;

/** Cards are 46% of the viewport wide, in a 1366 × 844 frame. */
const CARD_WIDTH_RATIO = 0.46;
const CARD_ASPECT = 844 / 1366;
/** Gap between cards, as a fraction of the card height. */
const CARD_MARGIN_RATIO = 0.15;
/** How far each card's side edges sag below its middle, in world units. */
const CARD_BEND = 0.021;
/** Points sampled along each curved edge of the bent card outline. */
const BEND_SAMPLES = 24;

/** A pose of the whole column, in world units / radians (y-up). */
type ScenePose = {
  /** Horizontal offset; `"viewport"` values are fractions of view width. */
  positionX: number | { viewport: number };
  positionZ: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  scale?: number;
};

/**
 * While the intro loads: laid back like a ramp, set right and deeper.
 * Horizontal offset matched to the reference render (its source default of
 * 0.6 world units sits visibly further left than what it ships).
 */
const LOADING_POSE: ScenePose = {
  positionX: { viewport: 0.26 },
  positionZ: -0.5,
  rotationX: -0.9,
  rotationY: 0,
  rotationZ: 0,
};

/** Resting on the homepage: turned away, leaning back, slightly twisted. */
const REST_POSE: ScenePose = {
  positionX: { viewport: 0.16 },
  positionZ: 0.3,
  rotationX: -0.41,
  rotationY: -0.87,
  rotationZ: 0.06,
};

/** Quick-navigator open: square to the viewer, centered and smaller. */
const FLAT_POSE: ScenePose = {
  positionX: 0,
  positionZ: 0,
  rotationX: 0,
  rotationY: 0,
  rotationZ: 0,
  scale: 0.55,
};

export type PoseName = "loading" | "rest" | "flat";

const POSES: Record<PoseName, ScenePose> = {
  loading: LOADING_POSE,
  rest: REST_POSE,
  flat: FLAT_POSE,
};

/** CSS-ready pose: px and degrees, y-down. Applied as nested Z → Y → X. */
export type CssPose = {
  x: number;
  z: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
};

export type StageGeometry = {
  /** CSS `perspective` that reproduces the camera, in px. */
  perspective: number;
  cardWidth: number;
  cardHeight: number;
  /** Card bend in px (see `bentCardClipPath`). */
  bend: number;
  /** Card height + gap: the distance between card centers. */
  pitch: number;
  /** How far the intro conveyor starts from its resting place, in px. */
  loadTravel: number;
  poses: Record<PoseName, CssPose>;
};

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

export function stageGeometry(
  width: number,
  height: number,
  cardCount: number,
): StageGeometry {
  const unit = height / VIEW_HEIGHT_UNITS;
  const cardWidth = CARD_WIDTH_RATIO * width;
  const cardHeight = cardWidth * CARD_ASPECT;
  const margin = CARD_MARGIN_RATIO * cardHeight;
  const pitch = cardHeight + margin;
  const columnHeight = pitch * cardCount - margin;

  const toCssPose = (pose: ScenePose): CssPose => ({
    x:
      typeof pose.positionX === "number"
        ? pose.positionX * unit
        : pose.positionX.viewport * width,
    z: pose.positionZ * unit,
    // y-up → y-down flips the sense of rotation about X and Z (not Y).
    rotateX: -toDegrees(pose.rotationX),
    rotateY: toDegrees(pose.rotationY),
    rotateZ: -toDegrees(pose.rotationZ),
    scale: pose.scale ?? 1,
  });

  return {
    perspective: CAMERA_DISTANCE * unit,
    cardWidth,
    cardHeight,
    bend: CARD_BEND * unit,
    pitch,
    loadTravel: columnHeight + height,
    poses: {
      loading: toCssPose(POSES.loading),
      rest: toCssPose(POSES.rest),
      flat: toCssPose(POSES.flat),
    },
  };
}

/**
 * Intro conveyor offset for a 0 → 1 load progress: the column holds still
 * for the first 20%, then travels the rest of the way in step with it.
 */
export function loadOffset(progress: number, travel: number): number {
  const t = Math.min(1, Math.max(0, (progress - 0.2) / 0.8));
  return -(1 - t) * travel;
}

/**
 * The bent card outline, as a CSS `clip-path` for a box of
 * `(width + bend) × (height + bend)`. Mirrors the reference vertex shader:
 *  - both long edges arch: the sides sit `bend` lower than the middle,
 *    following `bend * (1 - sin(πu))` across the width;
 *  - the top edge flares `bend / 2` wider each side and the bottom edge
 *    tucks in by the same amount (a slight keystone).
 * The image itself isn't warped — at this size only the outline reads.
 */
export function bentCardClipPath(
  width: number,
  height: number,
  bend: number,
): string {
  const half = bend / 2;
  const sag = (u: number) => bend * (1 - Math.sin(Math.PI * u));
  // `v` = 1 on the top edge, -1 on the bottom; shear grows toward the ends.
  const x = (u: number, v: number) => half + u * width + half * v * (2 * u - 1);
  const point = (px: number, py: number) =>
    `${px.toFixed(2)}px ${py.toFixed(2)}px`;

  const steps = Array.from({ length: BEND_SAMPLES + 1 }, (_, i) => i / BEND_SAMPLES);
  const top = steps.map((u) => point(x(u, 1), sag(u)));
  const bottom = [...steps]
    .reverse()
    .map((u) => point(x(u, -1), height + sag(u)));
  return `polygon(${[...top, ...bottom].join(", ")})`;
}
