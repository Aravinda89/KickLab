/**
 * A small 3D fighter. Poses say where the hands, feet and hips are; this file
 * works out the elbows and knees and projects the result to 2D.
 *
 * Axes: x = towards the opponent, y = up, z = the fighter's rear side.
 * Units are roughly centimetres. Everything is described for an orthodox
 * fighter; a southpaw is the exact mirror image, so it is flipped on screen.
 */

export type V3 = readonly [number, number, number];

export interface Pose {
  /** Turn of the whole body, in degrees. Positive turns towards the rear side. */
  root: number;
  pelvis: V3;
  /** 0 is square to the opponent, positive is turned side-on. */
  hipYaw: number;
  chestYaw: number;
  /** Forward lean and sideways tilt (positive = towards the rear side). */
  lean: number;
  tilt: number;
  leadHand: V3;
  rearHand: V3;
  /** Which way the elbow points. */
  leadElbow: V3;
  rearElbow: V3;
  /** Ankle positions. */
  leadFoot: V3;
  rearFoot: V3;
  /** Which way the toes point. */
  leadToe: V3;
  rearToe: V3;
  leadKnee: V3;
  rearKnee: V3;
}

export const GUARD: Pose = {
  root: 0,
  pelvis: [0, 84, 0],
  hipYaw: 42,
  chestYaw: 38,
  lean: 7,
  tilt: 0,
  leadHand: [35, 146, -5],
  rearHand: [22, 144, 9],
  leadElbow: [0.1, -1, -0.35],
  rearElbow: [0, -1, 0.5],
  leadFoot: [24, 7, -13],
  rearFoot: [-24, 10, 15],
  leadToe: [1, -0.18, 0.3],
  rearToe: [1, -0.35, 0.8],
  leadKnee: [1, 0, -0.1],
  rearKnee: [1, 0, 0.7],
};

const THIGH = 44;
const SHIN = 43;
const UPPER_ARM = 28;
const FOREARM = 27;
const SPINE = 48;
const HIP_HALF = 9;
const SHOULDER_HALF = 18;
const FOOT = 17;

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => {
  const l = len(a);
  return l < 1e-6 ? [0, -1, 0] : mul(a, 1 / l);
};
const rad = (d: number) => (d * Math.PI) / 180;

/** Unit vector pointing to the fighter's rear side for a given turn. */
const rearward = (yaw: number): V3 => [-Math.sin(rad(yaw)), 0, Math.cos(rad(yaw))];
const facing = (yaw: number): V3 => [Math.cos(rad(yaw)), 0, Math.sin(rad(yaw))];

/** Two-bone limb: returns the middle joint and the end, pulled in if out of reach. */
export function bend(from: V3, to: V3, a: number, b: number, pole: V3): [V3, V3] {
  const line = sub(to, from);
  const dir = norm(line);
  const dist = Math.max(Math.abs(a - b) + 1, Math.min(len(line), (a + b) * 0.998));
  const along = (a * a - b * b + dist * dist) / (2 * dist);
  const height = Math.sqrt(Math.max(0, a * a - along * along));
  const out = norm(sub(pole, mul(dir, dot(pole, dir))));
  return [add(from, add(mul(dir, along), mul(out, height))), add(from, mul(dir, dist))];
}

export interface Skeleton {
  hipL: V3; hipR: V3; kneeL: V3; kneeR: V3; ankleL: V3; ankleR: V3; toeL: V3; toeR: V3;
  shoulderL: V3; shoulderR: V3; elbowL: V3; elbowR: V3; handL: V3; handR: V3;
  neck: V3; head: V3; face: V3;
}

/** L = lead side, R = rear side. */
export function solve(p: Pose): Skeleton {
  const spine = norm([Math.tan(rad(p.lean)), 1, Math.tan(rad(p.tilt))]);
  const hipAxis = mul(rearward(p.hipYaw), HIP_HALF);
  const hipL = sub(p.pelvis, hipAxis);
  const hipR = add(p.pelvis, hipAxis);
  const chest = add(p.pelvis, mul(spine, SPINE));
  const shoulderAxis = mul(rearward(p.chestYaw), SHOULDER_HALF);
  const shoulderL = sub(chest, shoulderAxis);
  const shoulderR = add(chest, shoulderAxis);
  const [kneeL, ankleL] = bend(hipL, p.leadFoot, THIGH, SHIN, p.leadKnee);
  const [kneeR, ankleR] = bend(hipR, p.rearFoot, THIGH, SHIN, p.rearKnee);
  const [elbowL, handL] = bend(shoulderL, p.leadHand, UPPER_ARM, FOREARM, p.leadElbow);
  const [elbowR, handR] = bend(shoulderR, p.rearHand, UPPER_ARM, FOREARM, p.rearElbow);
  // Eyes stay on the opponent, so the head turns less than the chest.
  const look = facing(p.chestYaw * 0.25);
  const neck = add(chest, mul(spine, 5));
  const head = add(add(chest, mul(spine, 20)), mul(look, 4));
  const s = {
    hipL, hipR, kneeL, kneeR, ankleL, ankleR,
    toeL: add(ankleL, mul(norm(p.leadToe), FOOT)),
    toeR: add(ankleR, mul(norm(p.rearToe), FOOT)),
    shoulderL, shoulderR, elbowL, elbowR, handL, handR,
    neck, head, face: add(head, mul(look, 9)),
  };
  if (!p.root) return s;
  const c = Math.cos(rad(p.root));
  const n = Math.sin(rad(p.root));
  // The body turns around the lead foot, which is how a pivot works.
  const [px, , pz] = p.leadFoot;
  const turn = (v: V3): V3 => {
    const x = v[0] - px;
    const z = v[2] - pz;
    return [px + x * c - z * n, v[1], pz + x * n + z * c];
  };
  return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, turn(v)])) as unknown as Skeleton;
}

export function mix(a: Pose, b: Pose, t: number): Pose {
  const n = (x: number, y: number) => x + (y - x) * t;
  const v = (x: V3, y: V3): V3 => [n(x[0], y[0]), n(x[1], y[1]), n(x[2], y[2])];
  return {
    root: n(a.root, b.root),
    pelvis: v(a.pelvis, b.pelvis),
    hipYaw: n(a.hipYaw, b.hipYaw),
    chestYaw: n(a.chestYaw, b.chestYaw),
    lean: n(a.lean, b.lean),
    tilt: n(a.tilt, b.tilt),
    leadHand: v(a.leadHand, b.leadHand),
    rearHand: v(a.rearHand, b.rearHand),
    leadElbow: v(a.leadElbow, b.leadElbow),
    rearElbow: v(a.rearElbow, b.rearElbow),
    leadFoot: v(a.leadFoot, b.leadFoot),
    rearFoot: v(a.rearFoot, b.rearFoot),
    leadToe: v(a.leadToe, b.leadToe),
    rearToe: v(a.rearToe, b.rearToe),
    leadKnee: v(a.leadKnee, b.leadKnee),
    rearKnee: v(a.rearKnee, b.rearKnee),
  };
}

export interface Camera {
  /** Degrees around the fighter. 0 is side-on, 90 looks at the front. */
  turn: number;
  /** Degrees above the floor. */
  height: number;
  mirror: boolean;
}

/** Returns screen x, screen y (down is positive) and depth (larger is nearer). */
export function project(v: V3, cam: Camera): V3 {
  const a = rad(cam.turn);
  const e = rad(cam.height);
  const x = v[0] * Math.cos(a) - v[2] * Math.sin(a);
  const toward = v[0] * Math.sin(a) + v[2] * Math.cos(a);
  const y = v[1] * Math.cos(e) - toward * Math.sin(e);
  // Height is left out of the depth on purpose. The camera sits so low that it
  // would only make the chest cover the hips.
  return [cam.mirror ? -x : x, -y, toward];
}
