/** Bell, clapper and coach voice. Everything is generated, so it works offline. */

let ctx: AudioContext | undefined;

/** Browsers only allow sound after a tap, so call this from the start button. */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    ctx = undefined;
  }
  if ('speechSynthesis' in window) {
    const silent = new SpeechSynthesisUtterance(' ');
    silent.volume = 0;
    speechSynthesis.speak(silent);
  }
}

function tone(freq: number, delay: number, length: number, gain: number, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.004);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

function bell(times: number) {
  for (let i = 0; i < times; i++) {
    // Uneven partials are what make it sound like struck metal.
    [[620, 0.3], [1240, 0.16], [1705, 0.13], [2480, 0.07], [3380, 0.04]].forEach(([freq, gain]) =>
      tone(freq, i * 0.34, 1.6, gain),
    );
  }
}

export const sounds = {
  roundStart: () => bell(1),
  roundEnd: () => bell(2),
  finish: () => bell(3),
  warning: () => [0, 0.16, 0.32].forEach((d) => tone(1900, d, 0.06, 0.25, 'square')),
  tick: () => tone(880, 0, 0.12, 0.25),
};

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

function voice() {
  const english = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  // Local voices answer faster and work without a connection.
  return english.find((v) => v.localService && v.default) ?? english.find((v) => v.localService) ?? english[0];
}

export function say(text: string, rate = 1) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = voice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? 'en-US';
  u.rate = rate;
  speechSynthesis.speak(u);
}

export function hush() {
  if (canSpeak()) speechSynthesis.cancel();
}
