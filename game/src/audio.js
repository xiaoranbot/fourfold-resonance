// Tiny synthesized sound: no audio files, just oscillators with manners.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
if (!ctx) {
try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
if (ctx && ctx.state === 'suspended') ctx.resume();
return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.06, delay = 0, slide = 0) {
if (muted) return;
const ac = ensure();
if (!ac) return;
const t = ac.currentTime + delay;
const osc = ac.createOscillator();
const amp = ac.createGain();
osc.type = type;
osc.frequency.setValueAtTime(freq, t);
if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
amp.gain.setValueAtTime(gain, t);
amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
osc.connect(amp).connect(ac.destination);
osc.start(t);
osc.stop(t + dur + 0.02);
}

export const sfx = {
draw: () => tone(660, 0.09, 'triangle', 0.04, 0, 220),
play: () => { tone(392, 0.12, 'triangle', 0.06); tone(587, 0.14, 'triangle', 0.05, 0.06); },
resonate: () => { tone(523, 0.16, 'sine', 0.07); tone(784, 0.2, 'sine', 0.07, 0.08); tone(1046, 0.26, 'sine', 0.06, 0.16); },
attack: () => tone(180, 0.14, 'sawtooth', 0.05, 0, -90),
hurt: () => tone(140, 0.18, 'square', 0.045, 0, -60),
spell: () => tone(880, 0.22, 'sine', 0.055, 0, -440),
turn: () => tone(440, 0.1, 'triangle', 0.04),
win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.07, i * 0.13)),
lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.06, i * 0.16)),
click: () => tone(720, 0.05, 'triangle', 0.03),
};
