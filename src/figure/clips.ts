import { GUARD, mix, solve, type Pose, type V3 } from './rig';

/**
 * Each technique is a short run of poses. A frame moves from the previous pose
 * into `pose` over `ms`, then stays there for `hold`. `step` ties the frame to
 * the written step shown next to the figure.
 */
export interface Frame {
  pose: Pose;
  ms: number;
  hold: number;
  step: number;
  snap: boolean;
}

export type Limb = 'leadArm' | 'rearArm' | 'leadLeg' | 'rearLeg';

export interface Clip {
  start: Pose;
  frames: Frame[];
  /** Frame that best shows the technique, used for still pictures. */
  key: number;
  limbs: Limb[];
}

const guardHead = solve(GUARD).head;

/** Fills in a pose. Hands that are not mentioned stay in guard and follow the head. */
export function pose(p: Partial<Pose>): Pose {
  const full = { ...GUARD, ...p };
  const head = solve(full).head;
  const follow = (h: V3): V3 => [
    h[0] + head[0] - guardHead[0],
    h[1] + head[1] - guardHead[1],
    h[2] + head[2] - guardHead[2],
  ];
  return {
    ...full,
    leadHand: p.leadHand ?? follow(GUARD.leadHand),
    rearHand: p.rearHand ?? follow(GUARD.rearHand),
  };
}

const f = (step: number, ms: number, hold: number, p: Partial<Pose>, snap = false): Frame => ({
  step, ms, hold, snap, pose: pose(p),
});

const home = (step: number, ms = 240): Frame => f(step, ms, 0, {});

const pivotedRear = {
  rearFoot: [-22, 15, 13] as V3,
  rearToe: [1, -0.95, 0.05] as V3,
  rearKnee: [1, 0, 0.15] as V3,
};

const standing: Partial<Pose> = {
  pelvis: [0, 92, 0],
  hipYaw: 0,
  chestYaw: 0,
  lean: 0,
  leadHand: [4, 82, -25],
  rearHand: [4, 82, 25],
  leadElbow: [-1, 0, -0.4],
  rearElbow: [-1, 0, 0.4],
  leadFoot: [0, 7, -10],
  rearFoot: [0, 7, 10],
  leadToe: [1, -0.18, -0.1],
  rearToe: [1, -0.18, 0.1],
  leadKnee: [1, 0, 0],
  rearKnee: [1, 0, 0],
};

export const CLIPS: Record<string, Clip> = {
  stance: {
    start: pose(standing),
    key: 3,
    limbs: ['leadArm', 'rearArm'],
    frames: [
      f(0, 420, 260, { ...standing, pelvis: [-2, 87, 2], hipYaw: 30, chestYaw: 25, rearFoot: [-24, 9, 15], rearToe: [1, -0.3, 0.8], leadFoot: [22, 7, -13], leadToe: [1, -0.18, 0.2] }),
      f(1, 320, 260, { leadHand: [22, 96, -20], rearHand: [6, 96, 22], pelvis: [0, 83, 0] }),
      f(2, 380, 260, {}),
      f(3, 260, 200, { pelvis: [0, 81, 0] }),
      f(3, 260, 500, {}),
      f(3, 500, 0, standing),
    ],
  },

  step: {
    start: GUARD,
    key: 0,
    limbs: ['leadLeg', 'rearLeg'],
    frames: [
      f(0, 180, 60, { leadFoot: [42, 8, -13], pelvis: [7, 83, 0] }),
      f(1, 200, 420, { leadFoot: [42, 7, -13], rearFoot: [-6, 10, 15], pelvis: [18, 84, 0] }),
      f(2, 180, 60, { leadFoot: [42, 7, -13], rearFoot: [-24, 10, 15], pelvis: [11, 83, 0] }),
      f(3, 200, 380, {}),
    ],
  },

  pivot: {
    start: GUARD,
    key: 1,
    limbs: ['leadLeg'],
    frames: [
      f(0, 180, 60, { pelvis: [7, 82, -3], leadFoot: [24, 11, -13], leadToe: [1, -0.5, 0.3] }),
      f(1, 260, 80, { root: 55, pelvis: [6, 83, -2], leadFoot: [24, 11, -13], leadToe: [1, -0.5, 0.3] }, true),
      f(2, 160, 480, { root: 55 }),
      f(2, 420, 200, {}),
    ],
  },

  jab: {
    start: GUARD,
    key: 1,
    limbs: ['leadArm'],
    frames: [
      f(0, 70, 0, { pelvis: [2, 83, 0] }),
      f(1, 130, 70, { pelvis: [7, 83, 0], hipYaw: 50, chestYaw: 64, lean: 9, leadFoot: [31, 7, -13], leadHand: [84, 145, -2], leadElbow: [0, -1, -0.3], rearHand: [27, 145, 6] }, true),
      home(2, 230),
    ],
  },

  cross: {
    start: GUARD,
    key: 1,
    limbs: ['rearArm'],
    frames: [
      f(0, 90, 0, { ...pivotedRear, pelvis: [2, 83, 0], hipYaw: 25, chestYaw: 25 }),
      f(1, 150, 80, { ...pivotedRear, pelvis: [7, 83, -1], hipYaw: -14, chestYaw: -32, lean: 10, rearHand: [86, 145, -1], rearElbow: [0, -1, 0.4], leadHand: [28, 146, -9] }, true),
      home(2, 260),
    ],
  },

  'lead-hook': {
    start: GUARD,
    key: 1,
    limbs: ['leadArm'],
    frames: [
      f(0, 130, 0, { pelvis: [4, 82, -3], hipYaw: 24, chestYaw: 14, leadHand: [30, 138, -26], leadElbow: [-0.2, -0.3, -1] }),
      f(1, 150, 90, { pelvis: [3, 84, -1], hipYaw: 76, chestYaw: 88, lean: 5, leadHand: [54, 143, 18], leadElbow: [0.7, 0.25, -1], leadFoot: [24, 13, -13], leadToe: [0.35, -0.75, 1], leadKnee: [0.8, 0, 0.6], rearHand: [15, 146, 14] }, true),
      home(2, 280),
    ],
  },

  'rear-hook': {
    start: GUARD,
    key: 1,
    limbs: ['rearArm'],
    frames: [
      f(0, 130, 0, { pelvis: [2, 82, 2], hipYaw: 46, chestYaw: 48, rearHand: [12, 138, 30], rearElbow: [-0.3, -0.3, 1] }),
      f(1, 160, 90, { ...pivotedRear, pelvis: [7, 83, 0], hipYaw: -28, chestYaw: -46, rearHand: [56, 143, -8], rearElbow: [0.7, 0.25, 1], leadHand: [24, 147, -12] }, true),
      home(2, 280),
    ],
  },

  'lead-uppercut': {
    start: GUARD,
    key: 1,
    limbs: ['leadArm'],
    frames: [
      f(0, 150, 0, { pelvis: [3, 77, -4], chestYaw: 22, hipYaw: 32, tilt: -8, leadHand: [30, 114, -16], leadElbow: [-0.5, -1, -0.3] }),
      f(1, 150, 90, { pelvis: [6, 87, -2], chestYaw: 58, hipYaw: 54, lean: 3, leadHand: [52, 151, -4], leadElbow: [0.3, -1, -0.1], leadFoot: [24, 11, -13], leadToe: [1, -0.5, 0.6] }, true),
      home(2, 270),
    ],
  },

  'rear-uppercut': {
    start: GUARD,
    key: 1,
    limbs: ['rearArm'],
    frames: [
      f(0, 160, 0, { pelvis: [1, 76, 4], chestYaw: 48, tilt: 8, rearHand: [14, 110, 16], rearElbow: [-0.6, -1, 0.3] }),
      f(1, 160, 90, { ...pivotedRear, pelvis: [7, 86, 0], hipYaw: -14, chestYaw: -28, lean: 4, rearHand: [54, 151, 2], rearElbow: [0.3, -1, 0.1], leadHand: [26, 146, -11] }, true),
      home(2, 280),
    ],
  },

  'push-kick': {
    start: GUARD,
    key: 1,
    limbs: ['leadLeg'],
    frames: [
      f(0, 220, 40, { pelvis: [-10, 87, 5], hipYaw: 24, lean: -3, leadFoot: [22, 72, -6], leadToe: [1, 0.5, 0], leadKnee: [0.6, 1, 0], rearFoot: [-20, 8, 10] }),
      f(1, 150, 120, { pelvis: [-6, 87, 4], hipYaw: 26, chestYaw: 26, lean: -20, leadFoot: [84, 100, -1], leadToe: [0.25, 1, 0], leadKnee: [0.4, 1, 0], rearFoot: [-20, 10, 10], leadHand: [14, 134, -14], rearHand: [6, 139, 9] }, true),
      f(2, 190, 0, { pelvis: [-9, 87, 5], hipYaw: 24, lean: -4, leadFoot: [22, 70, -6], leadToe: [1, 0.4, 0], leadKnee: [0.6, 1, 0], rearFoot: [-20, 8, 10] }),
      home(3, 220),
    ],
  },

  'low-kick': {
    start: GUARD,
    key: 2,
    limbs: ['rearLeg'],
    frames: [
      f(0, 170, 0, { pelvis: [8, 83, -5], hipYaw: 30, leadFoot: [30, 7, -21], leadToe: [0.6, -0.18, -0.9] }),
      f(1, 130, 0, { pelvis: [12, 84, -8], hipYaw: -15, chestYaw: 10, leadFoot: [30, 9, -21], leadToe: [0.1, -0.3, -1], rearFoot: [2, 34, 34], rearToe: [0.3, -0.6, 0.5], rearKnee: [1, 0.3, 0.6], rearHand: [6, 128, 28] }),
      f(1, 130, 90, { pelvis: [14, 83, -8], hipYaw: -66, chestYaw: -30, lean: -4, tilt: -9, leadFoot: [30, 11, -21], leadToe: [-0.4, -0.45, -1], leadKnee: [0.4, 0, -1], rearFoot: [97, 42, -2], rearToe: [0.8, -0.4, -0.45], rearKnee: [0.3, 0.35, -0.7], rearHand: [-12, 104, 32], rearElbow: [-0.5, -0.6, 0.6], leadHand: [30, 146, -10] }, true),
      f(2, 240, 0, { pelvis: [8, 84, -5], hipYaw: 10, leadFoot: [30, 8, -21], leadToe: [0.5, -0.2, -0.8], rearFoot: [2, 30, 24], rearKnee: [1, 0.2, 0.5] }),
      home(3, 220),
    ],
  },

  'body-kick': {
    start: GUARD,
    key: 2,
    limbs: ['rearLeg'],
    frames: [
      f(0, 180, 0, { pelvis: [8, 84, -5], hipYaw: 28, leadFoot: [28, 7, -21], leadToe: [0.5, -0.18, -0.9] }),
      f(1, 150, 0, { pelvis: [10, 88, -10], hipYaw: -25, chestYaw: 0, lean: -6, tilt: -8, leadFoot: [28, 12, -21], leadToe: [-0.1, -0.5, -1], rearFoot: [10, 66, 38], rearToe: [0.3, -0.6, 0.5], rearKnee: [1, 0.8, 0.4], rearHand: [4, 128, 28] }),
      f(1, 140, 110, { pelvis: [10, 89, -12], hipYaw: -88, chestYaw: -34, lean: -17, tilt: -20, leadFoot: [28, 14, -21], leadToe: [-0.8, -0.65, -0.8], leadKnee: [0.1, 0, -1], rearFoot: [97, 121, -10], rearToe: [0.85, 0.1, -0.5], rearKnee: [-0.1, 0.9, -0.5], rearHand: [-24, 108, 22], rearElbow: [-0.6, -0.5, 0.6], leadHand: [16, 140, -26] }, true),
      f(2, 260, 0, { pelvis: [8, 86, -8], hipYaw: 0, lean: 0, leadFoot: [28, 10, -21], leadToe: [0.3, -0.3, -0.9], rearFoot: [4, 46, 28], rearKnee: [1, 0.4, 0.5] }),
      home(3, 240),
    ],
  },

  'switch-kick': {
    start: GUARD,
    key: 3,
    limbs: ['leadLeg'],
    frames: [
      f(0, 90, 0, { pelvis: [0, 87, 0], hipYaw: 0, chestYaw: 5, leadFoot: [4, 13, -13], rearFoot: [-2, 13, 14] }),
      f(0, 90, 30, { pelvis: [2, 82, 3], hipYaw: -34, chestYaw: -22, leadFoot: [-20, 12, -14], leadToe: [1, -0.6, -0.6], leadKnee: [1, 0, -0.5], rearFoot: [22, 7, 17], rearToe: [0.5, -0.18, 0.9], rearKnee: [1, 0, 0.3] }),
      f(1, 150, 0, { pelvis: [8, 88, 10], hipYaw: 25, chestYaw: 0, lean: -6, tilt: 8, rearFoot: [22, 12, 18], rearToe: [-0.1, -0.5, 1], rearKnee: [0.6, 0, 0.8], leadFoot: [10, 66, -38], leadToe: [0.3, -0.6, -0.5], leadKnee: [1, 0.8, -0.4], leadHand: [6, 128, -28] }),
      f(1, 140, 110, { pelvis: [8, 89, 12], hipYaw: 88, chestYaw: 34, lean: -17, tilt: 20, rearFoot: [22, 14, 18], rearToe: [-0.8, -0.65, 0.8], rearKnee: [0.1, 0, 1], leadFoot: [95, 121, 10], leadToe: [0.85, 0.1, 0.5], leadKnee: [-0.1, 0.9, 0.5], leadHand: [-22, 108, -22], leadElbow: [-0.6, -0.5, -0.6], rearHand: [14, 140, 26] }, true),
      f(2, 260, 0, { pelvis: [4, 86, 6], hipYaw: 20, chestYaw: 20, lean: 0, leadFoot: [20, 44, -20], leadKnee: [1, 0.4, -0.4], rearFoot: [4, 10, 16], rearToe: [0.5, -0.3, 0.9] }),
      home(2, 260),
    ],
  },

  knee: {
    start: GUARD,
    key: 1,
    limbs: ['rearLeg'],
    frames: [
      f(0, 180, 0, { pelvis: [6, 84, -2], leadHand: [54, 150, -8], rearHand: [50, 150, 8], hipYaw: 25, chestYaw: 10, rearFoot: [-20, 16, 13], rearToe: [1, -0.9, 0.2] }),
      f(1, 190, 130, { pelvis: [18, 91, -2], hipYaw: -22, chestYaw: -6, lean: -13, leadFoot: [22, 13, -11], leadToe: [1, -0.7, -0.4], rearFoot: [32, 78, 6], rearToe: [0.3, -1, 0], rearKnee: [1, 1, 0], leadHand: [40, 126, -12], rearHand: [38, 126, 14], leadElbow: [-0.2, -1, -0.6], rearElbow: [-0.2, -1, 0.6] }, true),
      f(2, 260, 0, { pelvis: [6, 85, -2], hipYaw: 10, rearFoot: [-4, 36, 14], rearKnee: [1, 0.3, 0.3] }),
      home(3, 200),
    ],
  },

  block: {
    start: GUARD,
    key: 0,
    limbs: ['rearArm'],
    frames: [
      f(0, 130, 0, { pelvis: [-1, 81, 1], chestYaw: 34, lean: 9, rearHand: [2, 154, 14], rearElbow: [1, 0, 0.3] }, true),
      f(1, 90, 320, { pelvis: [-1, 80, 1], chestYaw: 32, lean: 10, rearHand: [3, 153, 14], rearElbow: [1, 0, 0.3] }),
      home(2, 220),
    ],
  },

  slip: {
    start: GUARD,
    key: 1,
    limbs: [],
    frames: [
      f(0, 100, 0, { pelvis: [1, 81, 2], tilt: 6, lean: 9 }),
      f(1, 150, 200, { ...pivotedRear, pelvis: [3, 77, 5], hipYaw: 26, chestYaw: 14, lean: 13, tilt: 21 }, true),
      home(2, 230),
    ],
  },

  roll: {
    start: GUARD,
    key: 1,
    limbs: [],
    frames: [
      f(0, 170, 0, { pelvis: [1, 68, 9], lean: 20, tilt: 13 }),
      f(1, 150, 40, { pelvis: [3, 63, 0], lean: 25, tilt: 0 }),
      f(1, 170, 60, { pelvis: [4, 72, -9], lean: 15, tilt: -15 }),
      home(2, 220),
    ],
  },

  check: {
    start: GUARD,
    key: 1,
    limbs: ['leadLeg'],
    frames: [
      f(0, 110, 0, { pelvis: [-8, 85, 4], leadFoot: [22, 26, -16], leadKnee: [1, 0.2, -0.3] }),
      f(1, 140, 220, { pelvis: [-12, 87, 5], hipYaw: 30, chestYaw: 30, lean: 6, leadFoot: [23, 58, -24], leadToe: [1, 0.15, -0.4], leadKnee: [1, 0.6, -0.65], leadHand: [26, 140, -14], rearFoot: [-22, 9, 13] }, true),
      home(2, 240),
    ],
  },
};

export const clipMs = (c: Clip) => c.frames.reduce((t, x) => t + x.ms + x.hold, 0);

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const easeStrike = (t: number) => 1 - (1 - t) ** 2.4;

export interface Moment {
  pose: Pose;
  step: number;
}

/** The pose at a given time, where `ms` runs from 0 to `clipMs(clip)`. */
export function poseAt(clip: Clip, ms: number): Moment {
  let from = clip.start;
  let left = Math.max(0, ms);
  for (const frame of clip.frames) {
    if (left < frame.ms) {
      const t = left / frame.ms;
      return { pose: mix(from, frame.pose, frame.snap ? easeStrike(t) : easeInOut(t)), step: frame.step };
    }
    left -= frame.ms;
    if (left < frame.hold) return { pose: frame.pose, step: frame.step };
    left -= frame.hold;
    from = frame.pose;
  }
  const last = clip.frames[clip.frames.length - 1];
  return { pose: last.pose, step: last.step };
}

/** A still for one written step: the most telling frame that belongs to it. */
export function stepPose(clip: Clip, step: number): Pose {
  const key = clip.frames[clip.key];
  if (key.step === step) return key.pose;
  const own = clip.frames.filter((x) => x.step === step);
  return (own[own.length - 1] ?? key).pose;
}

/** Guard with a light bounce, for the moments between combinations. */
export function idlePose(ms: number): Pose {
  const wave = Math.sin((ms / 620) * Math.PI);
  return pose({ pelvis: [wave * 1.2, 83 + Math.abs(wave) * 1.6, 0] });
}
