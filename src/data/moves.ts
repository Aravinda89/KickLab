export type Group = 'base' | 'punch' | 'kick' | 'defence';

export interface Move {
  id: string;
  name: string;
  /** What the coach voice shouts. */
  call: string;
  /** Gym number, for punches only. */
  number?: number;
  group: Group;
  summary: string;
  /** Matched by position to the `step` of the frames in figure/clips.ts. */
  steps: string[];
  mistakes: string[];
  tip: string;
}

export const GROUPS: { id: Group; name: string }[] = [
  { id: 'base', name: 'Stance and footwork' },
  { id: 'punch', name: 'Punches' },
  { id: 'kick', name: 'Kicks and knees' },
  { id: 'defence', name: 'Defence' },
];

export const MOVES: Move[] = [
  {
    id: 'stance',
    name: 'Fighting stance',
    call: 'stance',
    group: 'base',
    summary: 'The position every strike starts from and comes back to.',
    steps: [
      'Stand with feet hip-width apart, then step your stronger side straight back. Keep the hip-width gap: your feet should not end up on one line.',
      'Bend both knees slightly and lift the rear heel. Your weight sits evenly between your feet.',
      'Bring both fists to cheek height, elbows close to your ribs, chin tucked down.',
      'Bounce gently. If someone nudged you from any side, you should be able to stay up.',
    ],
    mistakes: [
      'Feet on one line, which makes you easy to tip over.',
      'Hands sinking towards the chest when you get tired.',
      'Standing tall with locked knees.',
    ],
    tip: 'Check yourself in a mirror. From the front, your fists should hide your chin.',
  },
  {
    id: 'step',
    name: 'Step and slide',
    call: 'step',
    group: 'base',
    summary: 'How you move closer or further away without losing your stance.',
    steps: [
      'To go forward, push off the rear foot and step the front foot a short way.',
      'Slide the rear foot up by the same distance, so your stance is the same width as before.',
      'To go back, step the rear foot first.',
      'Bring the front foot back by the same distance and settle.',
    ],
    mistakes: [
      'Bringing the feet together in the middle of the step.',
      'Crossing your feet.',
      'Taking one big step where two small ones would do.',
    ],
    tip: 'The foot nearest to where you are going always moves first. That works sideways too.',
  },
  {
    id: 'pivot',
    name: 'Pivot',
    call: 'pivot',
    group: 'base',
    summary: 'Turns you off the line of attack and gives you a new angle.',
    steps: [
      'Put a little more weight on the ball of your front foot.',
      'Turn on that foot and let the rear foot swing round behind you.',
      'Land in the same stance, facing your new angle, with your hands still up.',
    ],
    mistakes: [
      'Turning on a flat foot, which twists the knee.',
      'Dropping the hands while the feet are busy.',
      'Swinging so far that you lose sight of your opponent.',
    ],
    tip: 'Pivot right after a lead hook. Your front foot is already turning.',
  },
  {
    id: 'jab',
    name: 'Jab',
    call: 'jab',
    number: 1,
    group: 'punch',
    summary: 'A quick, straight punch with the front hand. You will throw it more than anything else.',
    steps: [
      'Start in your stance with both hands up and relaxed.',
      'Send the front fist straight out as you take a small step. Turn the fist palm-down at the end and let your shoulder come up to cover your chin.',
      'Pull the fist straight back to your cheek, as fast as it went out.',
    ],
    mistakes: [
      'Dropping the hand on the way back.',
      'Lifting the elbow first, which shows the punch before it leaves.',
      'Letting the rear hand drift away from your face.',
    ],
    tip: 'Stop just short of a locked elbow, especially when you punch the air.',
  },
  {
    id: 'cross',
    name: 'Cross',
    call: 'cross',
    number: 2,
    group: 'punch',
    summary: 'The straight punch from the rear hand. Its power comes from the floor and the hips.',
    steps: [
      'Push off the ball of your rear foot and start turning the hip.',
      'Let the hip and shoulder carry the rear fist straight ahead. The rear heel turns outward, and the front hand guards your face.',
      'Turn the hip back and bring the fist home to your cheek.',
    ],
    mistakes: [
      'Punching with the arm only, while the rear foot stays flat.',
      'Leaning so far that your nose passes your front knee.',
      'Dropping the front hand as the rear one goes out.',
    ],
    tip: 'Imagine putting out a cigarette with your rear foot. That is the turn you want.',
  },
  {
    id: 'lead-hook',
    name: 'Lead hook',
    call: 'hook',
    number: 3,
    group: 'punch',
    summary: 'A short, round punch with the front hand that comes in from the side.',
    steps: [
      'Turn your front shoulder in slightly and shift weight onto the front foot.',
      'Lift the elbow to shoulder height, keep the arm bent at about a right angle, and turn your whole body with the punch. Pivot on the front foot.',
      'Stop the fist in front of your face, then return to guard.',
    ],
    mistakes: [
      'Swinging wide with a nearly straight arm.',
      'Moving the arm without turning the hip and foot.',
      'Letting the fist carry on past the target.',
    ],
    tip: 'Fist, elbow and shoulder should finish at about the same height.',
  },
  {
    id: 'rear-hook',
    name: 'Rear hook',
    call: 'rear hook',
    number: 4,
    group: 'punch',
    summary: 'The same round punch from the rear hand, for close range.',
    steps: [
      'Load a little weight on the rear foot and lift the rear elbow.',
      'Pivot the rear foot and turn the hip, bringing the bent arm round at shoulder height.',
      'Stop at the centre line and return to guard.',
    ],
    mistakes: [
      'Throwing it from too far away and having to reach.',
      'Winding up behind your body.',
      'Forgetting the front hand by your cheek.',
    ],
    tip: 'If you can only reach with a straight arm, throw a cross instead.',
  },
  {
    id: 'lead-uppercut',
    name: 'Lead uppercut',
    call: 'lead uppercut',
    number: 5,
    group: 'punch',
    summary: 'A rising punch with the front hand that comes up through the middle.',
    steps: [
      'Bend the knees and dip slightly to your front side. The fist drops only a little.',
      'Push up through the front leg and drive the fist upward, palm facing you.',
      'Stop at chin height and go straight back to guard.',
    ],
    mistakes: [
      'Dropping the hand to the waist to wind up.',
      'Lifting with the arm while the legs stay still.',
      'Leaning back as you punch.',
    ],
    tip: 'Think of your legs as the punch and your arm as the thing that delivers it.',
  },
  {
    id: 'rear-uppercut',
    name: 'Rear uppercut',
    call: 'uppercut',
    number: 6,
    group: 'punch',
    summary: 'The stronger uppercut, from the rear hand.',
    steps: [
      'Bend the knees and dip slightly to your rear side.',
      'Drive off the rear foot, turn the hip through, and bring the fist up the middle with the palm facing you.',
      'Stop at chin height and return to guard.',
    ],
    mistakes: [
      'Swinging outward and up, so the punch comes round the side.',
      'Letting the front hand drop.',
      'Throwing it from long range.',
    ],
    tip: 'Follow it with a lead hook. Your weight has already moved to the front.',
  },
  {
    id: 'push-kick',
    name: 'Push kick',
    call: 'push kick',
    group: 'kick',
    summary: 'A straight push with the ball of the front foot that keeps people away. Also called a teep.',
    steps: [
      'Shift your weight back and lift the front knee high, with your toes pulled up.',
      'Push your hips forward and drive the ball of the foot straight out at belly height. Lean back a little for balance.',
      'Bend the knee again before you put the foot down.',
      'Land back in your stance, ready to move.',
    ],
    mistakes: [
      'Swinging a straight leg up from the floor.',
      'Hitting with the toes.',
      'Falling forward because the leg never came back.',
    ],
    tip: 'It is a push, not a snap. Picture shutting a heavy door with your foot.',
  },
  {
    id: 'low-kick',
    name: 'Low kick',
    call: 'low kick',
    group: 'kick',
    summary: 'A round kick to the thigh with the rear shin.',
    steps: [
      'Step the front foot slightly out to the side with the toes turned out.',
      'Swing the rear leg round and turn your hip over, so you would land with the shin. The rear arm swings down as the front hand guards your face.',
      'Bring the leg back the way it came.',
      'Finish in your stance.',
    ],
    mistakes: [
      'Kicking with the foot, which is easily hurt. Use the lower shin.',
      'Keeping the standing foot fixed, which strains the knee.',
      'Dropping both hands.',
    ],
    tip: 'Turn the standing foot first. If it turns, the hip follows on its own.',
  },
  {
    id: 'body-kick',
    name: 'Body kick',
    call: 'body kick',
    group: 'kick',
    summary: 'The full round kick to the ribs. The same path as the low kick, with more hip and more balance.',
    steps: [
      'Step out with the front foot, toes turned out, and rise onto the ball of that foot.',
      'Drive the hip through and swing the leg up to rib height. The standing foot turns until the heel points at the target.',
      'Let the leg come back down under control.',
      'Return to your stance.',
    ],
    mistakes: [
      'Kicking higher than you can control.',
      'Leaning so far back that you cannot follow up.',
      'Lifting the leg first and turning the hip after.',
    ],
    tip: 'Clean and low beats high and wobbly. Height comes with flexible hips, so give it time.',
  },
  {
    id: 'switch-kick',
    name: 'Switch kick',
    call: 'switch kick',
    group: 'kick',
    summary: 'A quick swap of the feet that gives the front leg the power of a rear kick.',
    steps: [
      'Swap your feet in one small, flat hop, so your front leg is now behind you.',
      'Kick straight away with that leg: turn the standing foot, turn the hip, land with the shin.',
      'Bring the leg back and settle into your normal stance.',
    ],
    mistakes: [
      'Jumping up in the switch. Stay low and quick.',
      'Pausing between the switch and the kick.',
      'Dropping the rear hand as you turn.',
    ],
    tip: 'Drill the switch alone until it makes almost no sound.',
  },
  {
    id: 'knee',
    name: 'Rear knee',
    call: 'knee',
    group: 'kick',
    summary: 'A close-range strike straight up the middle.',
    steps: [
      'Reach both hands forward as if you were taking hold of someone\'s neck and shoulder.',
      'Drive the rear knee up and forward as you pull the hands down. Push your hips through and point your toes at the floor.',
      'Lower the leg behind you.',
      'Finish in your stance with your hands back up.',
    ],
    mistakes: [
      'Lifting the knee without pushing the hips forward.',
      'Folding your chest down over the knee.',
      'Standing flat on the supporting foot.',
    ],
    tip: 'Come up tall on the ball of your standing foot. Height gives you reach.',
  },
  {
    id: 'block',
    name: 'High block',
    call: 'block',
    group: 'defence',
    summary: 'Covers the side of your head against hooks and high kicks.',
    steps: [
      'Bring your glove to the back of your ear, as if you were answering a phone. The elbow points forward.',
      'Bend your knees and tighten your body as the strike lands on your arm.',
      'Drop straight back into guard and answer with a punch.',
    ],
    mistakes: [
      'Holding the arm away from your head, so it gets knocked into you.',
      'Closing your eyes or turning away.',
      'Blocking and then waiting.',
    ],
    tip: 'Practise it on both sides. The figure shows the rear side.',
  },
  {
    id: 'slip',
    name: 'Slip',
    call: 'slip',
    group: 'defence',
    summary: 'A small move of the head that lets a straight punch go past.',
    steps: [
      'Bend your knees and keep your eyes on your opponent.',
      'Turn your shoulders and lean slightly to the rear side, so your head leaves the centre line. Move it only a few centimetres.',
      'Come back to the middle, or punch from where you are.',
    ],
    mistakes: [
      'Bending at the waist and looking at the floor.',
      'Moving much further than you need.',
      'Letting the hands follow the punch.',
    ],
    tip: 'Hang a string at head height and slip from one side of it to the other.',
  },
  {
    id: 'roll',
    name: 'Roll',
    call: 'roll',
    group: 'defence',
    summary: 'Takes your head under a hook and out on the other side. Also called a bob and weave.',
    steps: [
      'Bend your knees and sink straight down. Your legs do the work, not your back.',
      'Shift your weight across, so your head draws the letter U.',
      'Rise on the other side with your hands up, ready to throw a hook.',
    ],
    mistakes: [
      'Bending forward at the waist, into a knee or uppercut.',
      'Looking down.',
      'Dropping your hands for balance.',
    ],
    tip: 'If your thighs are not complaining, you are bending your back instead.',
  },
  {
    id: 'check',
    name: 'Shin check',
    call: 'check',
    group: 'defence',
    summary: 'Lifts the front shin to meet a low kick before it reaches your thigh.',
    steps: [
      'Shift your weight onto the rear leg as the kick starts.',
      'Lift the front knee up and slightly out, with the toes pulled up, until it is close to your elbow.',
      'Put the foot down in your stance and kick or punch back.',
    ],
    mistakes: [
      'Lifting only the foot and leaving the thigh open.',
      'Leaning back.',
      'Dropping your hands to your knee.',
    ],
    tip: 'Hold the check for three slow breaths. It is the best balance drill there is.',
  },
];

const byId = new Map(MOVES.map((m) => [m.id, m]));

export function move(id: string): Move {
  const m = byId.get(id);
  if (!m) throw new Error(`Unknown move: ${id}`);
  return m;
}

export const findMove = (id: string) => byId.get(id);
