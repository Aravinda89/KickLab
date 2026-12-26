import type { Pace } from '../session/plan';

export interface Drill {
  rounds: number;
  workSec: number;
  restSec: number;
  pace: Pace;
  combos: string[][];
}

export interface Lesson {
  id: string;
  title: string;
  goal: string;
  moves: string[];
  /** What to pay attention to while drilling. */
  focus: string[];
  drill: Drill;
}

export interface Stage {
  title: string;
  about: string;
  lessons: Lesson[];
}

const drill = (rounds: number, workSec: number, restSec: number, pace: Pace, combos: string[]): Drill => ({
  rounds, workSec, restSec, pace, combos: combos.map((x) => x.split(' ')),
});

export const STAGES: Stage[] = [
  {
    title: 'Find your feet',
    about: 'Stand, move and throw your first straight punches.',
    lessons: [
      {
        id: 'stance',
        title: 'Stance and footwork',
        goal: 'Hold a balanced stance and move in it without your feet crossing.',
        moves: ['stance', 'step'],
        focus: [
          'After every step, look down once. Is your stance still hip-width?',
          'Keep your fists at your cheeks the whole round, even when nothing is happening.',
        ],
        drill: drill(2, 60, 45, 'slow', ['step', 'step step']),
      },
      {
        id: 'jab',
        title: 'The jab',
        goal: 'Throw a straight, fast jab and bring it back to your face.',
        moves: ['jab'],
        focus: [
          'Watch the return. The hand comes back at the height it went out.',
          'Breathe out sharply through your mouth with each punch.',
        ],
        drill: drill(2, 90, 45, 'slow', ['jab', 'jab jab', 'step jab']),
      },
      {
        id: 'cross',
        title: 'The cross and the one-two',
        goal: 'Put your hips behind the rear hand, then join it to the jab.',
        moves: ['cross'],
        focus: [
          'Your rear heel should turn outward on every cross.',
          'In the one-two, the jab is on its way back as the cross goes out.',
        ],
        drill: drill(3, 90, 45, 'slow', ['cross', 'jab cross', 'jab', 'jab jab cross']),
      },
      {
        id: 'block',
        title: 'Cover up',
        goal: 'Block a round strike to the head and answer straight away.',
        moves: ['block'],
        focus: [
          'Glove tight against your head, elbow forward.',
          'Never block twice in a row without punching back.',
        ],
        drill: drill(3, 90, 45, 'slow', ['block', 'block cross', 'jab cross', 'jab cross block']),
      },
    ],
  },
  {
    title: 'Add your legs',
    about: 'Hooks, kicks and the defence that goes with them.',
    lessons: [
      {
        id: 'hook',
        title: 'The lead hook',
        goal: 'Turn your whole body into a short, tight hook.',
        moves: ['lead-hook'],
        focus: [
          'Elbow up to shoulder height before the turn.',
          'After a cross your weight is already loaded. Let the hook unwind it.',
        ],
        drill: drill(3, 120, 45, 'slow', ['lead-hook', 'cross lead-hook', 'jab cross lead-hook']),
      },
      {
        id: 'push-kick',
        title: 'The push kick',
        goal: 'Use your front foot to hold someone at a distance.',
        moves: ['push-kick'],
        focus: [
          'Knee up first, then push. Those are two separate parts.',
          'Get the foot back under you before you throw anything else.',
        ],
        drill: drill(3, 120, 45, 'slow', ['push-kick', 'jab push-kick', 'push-kick cross', 'jab cross']),
      },
      {
        id: 'low-kick',
        title: 'The low kick',
        goal: 'Turn your hip over and land with the shin.',
        moves: ['low-kick'],
        focus: [
          'Standing foot turns first, every time.',
          'If you spin when you miss, that is fine. Come back round to your stance.',
        ],
        drill: drill(3, 120, 60, 'slow', ['low-kick', 'jab low-kick', 'cross low-kick', 'jab cross low-kick']),
      },
      {
        id: 'check',
        title: 'Check and slip',
        goal: 'Stop a low kick with your shin and let a straight punch go past.',
        moves: ['check', 'slip'],
        focus: [
          'Stay upright on the check. Leaning back costs you the counter.',
          'Slip with your knees and shoulders, and keep looking forward.',
        ],
        drill: drill(3, 120, 45, 'slow', ['check', 'slip', 'check cross', 'slip cross', 'check low-kick', 'slip cross lead-hook']),
      },
    ],
  },
  {
    title: 'Put it together',
    about: 'Bigger kicks, close range, and rounds that flow.',
    lessons: [
      {
        id: 'body-kick',
        title: 'The body kick',
        goal: 'Kick to rib height and keep your balance.',
        moves: ['body-kick'],
        focus: [
          'Kick only as high as you can while your guard hand stays up.',
          'Rise onto the ball of the standing foot.',
        ],
        drill: drill(3, 120, 60, 'steady', ['body-kick', 'jab body-kick', 'jab cross', 'jab cross lead-hook body-kick']),
      },
      {
        id: 'uppercuts',
        title: 'Uppercuts and the roll',
        goal: 'Punch up the middle, and duck under the hook that comes back.',
        moves: ['rear-uppercut', 'lead-uppercut', 'roll'],
        focus: [
          'Your legs lift the uppercut.',
          'Roll by bending your knees and keep your eyes up.',
        ],
        drill: drill(3, 120, 60, 'steady', ['rear-uppercut', 'lead-uppercut cross', 'jab rear-uppercut lead-hook', 'roll', 'roll lead-hook']),
      },
      {
        id: 'knee',
        title: 'Knees and the switch kick',
        goal: 'Strike up close, and make your front leg as strong as the rear.',
        moves: ['knee', 'switch-kick'],
        focus: [
          'Hips forward on the knee, chest tall.',
          'The switch is quick and flat. No jump.',
        ],
        drill: drill(3, 120, 60, 'steady', ['knee', 'jab cross knee', 'switch-kick', 'cross switch-kick']),
      },
      {
        id: 'flow',
        title: 'Rounds that flow',
        goal: 'Mix punches, kicks and defence, and leave at an angle.',
        moves: ['pivot', 'rear-hook'],
        focus: [
          'Finish every combination with your feet: step out or pivot.',
          'Relax between calls. Tight shoulders get tired first.',
        ],
        drill: drill(4, 120, 60, 'steady', [
          'jab cross pivot',
          'jab cross lead-hook rear-hook',
          'jab cross lead-hook low-kick',
          'slip cross lead-hook',
          'check cross low-kick',
          'push-kick cross lead-hook',
          'jab cross roll lead-hook',
        ]),
      },
    ],
  },
];

export const LESSONS: Lesson[] = STAGES.flatMap((s) => s.lessons);

export const findLesson = (id: string) => LESSONS.find((l) => l.id === id);
