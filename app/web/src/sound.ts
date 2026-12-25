// Tiny WebAudio synth: no audio files, no licensing.
import { getState } from "./store";

let ctx: AudioContext | null = null;
const ac = () => (ctx ??= new AudioContext());

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.25, slideTo?: number) {
  const a = ac();
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime + start);
  if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, a.currentTime + start + dur);
  g.gain.setValueAtTime(0, a.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, a.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start);
  o.stop(a.currentTime + start + dur + 0.05);
}

function noise(start: number, dur: number, gain = 0.15) {
  const a = ac();
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  const g = a.createGain();
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 900;
  g.gain.value = gain;
  src.buffer = buf;
  src.connect(f).connect(g).connect(a.destination);
  src.start(a.currentTime + start);
}

const on = () => !getState().muted;

export const sfx = {
  ding() {
    if (!on()) return;
    tone(880, 0, 0.35, "sine", 0.3);
    tone(1320, 0.08, 0.5, "sine", 0.25);
  },
  buzz() {
    if (!on()) return;
    tone(110, 0, 0.6, "sawtooth", 0.2);
    tone(116, 0, 0.6, "square", 0.12);
  },
  flip() {
    if (!on()) return;
    tone(600, 0, 0.12, "triangle", 0.18, 1200);
  },
  pop() {
    if (!on()) return;
    tone(300, 0, 0.15, "square", 0.12, 900);
  },
  tick() {
    if (!on()) return;
    tone(1500, 0, 0.04, "square", 0.06);
  },
  drumroll(seconds = 2) {
    if (!on()) return;
    const n = Math.floor(seconds * 28);
    for (let i = 0; i < n; i++) noise(i / 28, 0.05, 0.05 + (0.15 * i) / n);
    noise(seconds, 0.6, 0.35);
    tone(160, seconds, 0.5, "sine", 0.4);
  },
  fanfare() {
    if (!on()) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.4, "triangle", 0.22));
    tone(1047, 0.6, 0.9, "triangle", 0.25);
    tone(784, 0.6, 0.9, "triangle", 0.18);
  },
  trombone() {
    if (!on()) return;
    [392, 370, 349].forEach((f, i) => tone(f, i * 0.35, 0.33, "sawtooth", 0.12));
    tone(330, 1.05, 0.9, "sawtooth", 0.12, 300);
  },
};
