import { move } from './moves';

export type Level = 1 | 2 | 3;
export type Focus = 'punches' | 'strikes' | 'all';

interface Combo {
  level: Level;
  moves: string[];
}

const c = (level: Level, moves: string): Combo => ({ level, moves: moves.split(' ') });

export const COMBOS: Combo[] = [
  c(1, 'jab'),
  c(1, 'cross'),
  c(1, 'jab jab'),
  c(1, 'jab cross'),
  c(1, 'jab push-kick'),
  c(1, 'push-kick'),
  c(1, 'cross lead-hook'),
  c(1, 'jab low-kick'),
  c(1, 'low-kick'),
  c(1, 'block cross'),
  c(1, 'check cross'),
  c(1, 'slip cross'),

  c(2, 'jab jab cross'),
  c(2, 'jab cross lead-hook'),
  c(2, 'cross lead-hook cross'),
  c(2, 'jab rear-uppercut lead-hook'),
  c(2, 'jab cross lead-uppercut'),
  c(2, 'jab cross low-kick'),
  c(2, 'lead-hook low-kick'),
  c(2, 'push-kick cross lead-hook'),
  c(2, 'jab cross knee'),
  c(2, 'cross switch-kick'),
  c(2, 'jab body-kick'),
  c(2, 'block cross lead-hook'),
  c(2, 'slip cross lead-hook'),
  c(2, 'check cross low-kick'),
  c(2, 'jab roll lead-hook'),
  c(2, 'jab cross pivot'),

  c(3, 'jab cross lead-hook cross'),
  c(3, 'jab lead-uppercut cross lead-hook'),
  c(3, 'cross lead-hook rear-uppercut lead-hook'),
  c(3, 'jab cross lead-hook rear-hook'),
  c(3, 'jab jab cross lead-hook cross'),
  c(3, 'jab cross lead-hook low-kick'),
  c(3, 'jab cross lead-hook body-kick'),
  c(3, 'jab cross switch-kick cross'),
  c(3, 'cross lead-uppercut cross knee'),
  c(3, 'push-kick jab cross low-kick'),
  c(3, 'jab cross slip cross lead-hook'),
  c(3, 'jab cross roll lead-hook low-kick'),
  c(3, 'block cross lead-hook body-kick'),
  c(3, 'check cross lead-hook low-kick'),
  c(3, 'slip rear-uppercut lead-hook low-kick'),
  c(3, 'jab cross lead-hook pivot cross'),
];

const allowed: Record<Focus, (id: string) => boolean> = {
  punches: (id) => move(id).group === 'punch',
  strikes: (id) => move(id).group === 'punch' || move(id).group === 'kick',
  all: () => true,
};

/** Combinations for a level. Higher levels keep some from the level below. */
export function pool(level: Level, focus: Focus): string[][] {
  return COMBOS.filter((x) => x.level === level || x.level === level - 1)
    .filter((x) => x.moves.every(allowed[focus]))
    .map((x) => x.moves);
}
