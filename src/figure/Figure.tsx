import { useMemo } from 'react';
import type { Limb } from './clips';
import { project, solve, type Camera, type Pose, type V3 } from './rig';

interface Props {
  pose: Pose;
  limbs?: Limb[];
  turn?: number;
  mirror?: boolean;
  label?: string;
  className?: string;
}

const lerp = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

interface Part {
  depth: number;
  node: React.ReactNode;
}

const MAT = 62;

export function Figure({ pose, limbs = [], turn = 32, mirror = false, label, className }: Props) {
  const { floor, parts } = useMemo(() => {
    const cam: Camera = { turn, height: 11, mirror };
    const s = solve(pose);
    const at = (v: V3) => project(v, cam);
    const xy = (v: V3) => {
      const p = at(v);
      return `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    };
    const out: Part[] = [];

    const nearness = (pts: V3[]) => pts.reduce((t, p) => t + at(p)[2], 0) / pts.length;
    // `join` lists extra points that carry the colour, but not the outline, a
    // little way past a joint. Without it the outline cuts the limb in two.
    const bone = (key: string, pts: V3[], width: number, cls: string, depth = nearness(pts), join: V3[] = []) => {
      const points = pts.map(xy).join(' ');
      out.push({
        depth,
        node: (
          <g key={key}>
            <polyline points={points} className="fig-edge" strokeWidth={width + 5} />
            <polyline points={points} className={cls} strokeWidth={width} />
            {join.length > 0 && (
              <polyline points={join.map(xy).join(' ')} className={cls} strokeWidth={width} />
            )}
          </g>
        ),
      });
    };
    const ball = (key: string, v: V3, r: number, cls: string, depth: number) => {
      const p = at(v);
      out.push({
        depth,
        node: (
          <g key={key}>
            <circle cx={p[0]} cy={p[1]} r={r + 2.5} className="fig-edge-fill" />
            <circle cx={p[0]} cy={p[1]} r={r} className={cls} />
          </g>
        ),
      });
    };

    const leg = (side: 'lead' | 'rear', hip: V3, knee: V3, ankle: V3, toe: V3) => {
      const on = limbs.includes(`${side}Leg`);
      const skin = on ? 'fig-hot' : `fig-${side}`;
      bone(`${side}-shin`, [knee, ankle, toe], 12.5, skin, undefined, [knee, lerp(knee, hip, 0.24)]);
      const thigh = nearness([hip, knee]);
      bone(`${side}-thigh`, [hip, knee], 12.5, skin, thigh, [knee, lerp(knee, ankle, 0.24)]);
      bone(`${side}-shorts`, [hip, lerp(hip, knee, 0.45)], 20, 'fig-shorts', thigh + 0.1);
    };
    const arm = (side: 'lead' | 'rear', shoulder: V3, elbow: V3, hand: V3) => {
      const on = limbs.includes(`${side}Arm`);
      const skin = on ? 'fig-hot' : `fig-${side}`;
      const fore = nearness([elbow, hand]) + 1;
      bone(`${side}-upper`, [shoulder, elbow], 10.5, skin, undefined, [elbow, lerp(elbow, hand, 0.3)]);
      bone(`${side}-fore`, [elbow, hand], 10.5, skin, fore, [elbow, lerp(elbow, shoulder, 0.3)]);
      ball(`${side}-glove`, hand, 9, on ? 'fig-hot-fill' : 'fig-glove', Math.max(fore, at(hand)[2]) + 0.1);
    };

    leg('lead', s.hipL, s.kneeL, s.ankleL, s.toeL);
    leg('rear', s.hipR, s.kneeR, s.ankleR, s.toeR);
    arm('lead', s.shoulderL, s.elbowL, s.handL);
    arm('rear', s.shoulderR, s.elbowR, s.handR);

    const torso = [s.shoulderL, s.shoulderR, s.hipR, s.hipL];
    const torsoPoints = torso.map(xy).join(' ');
    out.push({
      depth: nearness(torso),
      node: (
        <g key="torso">
          <polygon points={torsoPoints} className="fig-edge" strokeWidth={19} />
          <polygon points={torsoPoints} className="fig-torso" strokeWidth={14} />
        </g>
      ),
    });
    bone('waist', [s.hipL, s.hipR], 18, 'fig-shorts', nearness(torso) + 0.1);
    const face = at(s.face);
    const head = at(s.head);
    ball('head', s.head, 11.5, 'fig-head', head[2]);
    // A small brow line shows which way the fighter is looking from any angle.
    if (face[2] > head[2] - 5) {
      out.push({
        depth: head[2] + 0.1,
        node: <circle key="face" cx={face[0]} cy={face[1] + 1} r={2.6} className="fig-face" />,
      });
    }

    out.sort((a, b) => a.depth - b.depth);
    const corners: V3[] = [[-MAT, 0, -MAT], [MAT, 0, -MAT], [MAT, 0, MAT], [-MAT, 0, MAT]];
    return {
      floor: { mat: corners.map(xy).join(' '), a: at([-MAT, 0, 0]), b: at([MAT, 0, 0]) },
      parts: out,
    };
  }, [pose, limbs, turn, mirror]);

  return (
    <svg
      viewBox="-126 -186 252 220"
      className={`figure ${className ?? ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <polygon points={floor.mat} className="fig-mat" />
      <line x1={floor.a[0]} y1={floor.a[1]} x2={floor.b[0]} y2={floor.b[1]} className="fig-line" />
      {parts.map((p) => p.node)}
    </svg>
  );
}
