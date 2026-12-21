import lines from './lines.json';
import toast from './toast.json';
import { endingLength } from './cues.js';

// Times are relative to the first frame of sunrise, including when replayed from the results.
export const threshold = 7.2,
  salvo = 12.55,
  impact = 14.32,
  reunion = 20,
  cheers = 41.6;
export const farewell = [...toast, [cheers, ...lines[9].slice(1)]];
export const voices = [...toast.map((_, i) => 'toast' + i), 9];
export const shots = Array.from({ length: 8 }, (_, i) => salvo + i * 0.173);
export const swings = [21.5, 23, 24.5, 26, 27.5, 29, 30.5, 32, 34, 35.5, 37, 38.5, 40, 41.5, 43];
export const jackpot = swings[7];

export function closingScore({ sound, music, sample, audio, durations }) {
  // Chimes become the high notes of the dawn theme.
  const note = (at, f, len, v) => {
    sound(at, len, f, f, v, 'sine');
    sound(at, len * 0.46, f * 2.003, f * 2, v * 0.38, 'triangle');
  };
  [392, 494, 587, 784, 988, 880, 784, 587].forEach((f, i) => note(0.12 + 0.33 * i, f, 2.2, 0.14));
  for (const [i, base] of [196, 164.8, 130.8, 146.8].entries()) {
    for (const k of [1, 1.5, 2]) note(i * 1.8, base * k, 3.46, 0.058);
  }
  sound(0, 8.5, 1550, 390, 0.043, 'noise');
  for (const at of [1.8, 2.08, 3.7, 5.01, 5.23, 6.75]) {
    sound(at, 0.19, 1930, 3570, 0.05);
    sound(at + 0.09, 0.16, 3320, 2100, 0.037);
  }
  sound(6.42, 1.05, 680, 1750, 0.21, 'noise');
  note(threshold, 1050, 1, 0.13);
  note(threshold + 0.18, 784, 1, 0.09);
  for (let i = 0; i < 18; i++) {
    sound(4.88 + 0.345 * i, 0.18, 142, 52, 0.18);
    sound(4.86 + 0.345 * i, 0.081, 1520, 193, 0.066, 'noise');
  }
  sound(7.32, 4.5, 85, 48, 0.24, 'triangle');
  sound(10.62, 1.3, 171, 68, 0.24, 'sawtooth');
  for (const t of [11.8, 12.04]) {
    sound(t, 0.13, 4050, 380, 0.32, 'noise');
    sound(t, 0.06, 750, 190, 0.14, 'square');
  }
  for (const [i, at] of shots.entries()) {
    sound(at, 0.18, 240, 42, 0.375);
    sound(at, 0.103, 3340, 360, 0.37, 'noise');
    sound(at + 0.075, 0.19, 710 + i * 27, 1230, 0.082);
    for (let n = 0; n < 5; n++) sound(at + n * 0.19, 0.152, 2350, 468, 0.054, 'noise');
  }
  sound(impact, 0.86, 3520, 136, 0.49, 'noise');
  sound(impact, 0.54, 175, 28, 0.55);
  sound(impact + 0.05, 0.7, 548, 76, 0.15, 'triangle');
  sound(15.15, 0.59, 106, 30, 0.51);
  sound(15.15, 0.29, 1870, 77, 0.39, 'noise');
  [659, 587, 494, 392, 262].forEach((f, i) => note(15.23 + i * 0.117, f, 0.45, 0.14));
  sound(16.03, 1.89, 490, 1840, 0.116);
  [523, 659, 784, 1047].forEach((f, i) => note(17.68 + i * 0.134, f, 1.4, 0.15));

  const gain = [
    [reunion, 0],
    [reunion + 0.31, 0.4],
  ];
  farewell.forEach(([at], i) => {
    const stop = at + durations[i];
    gain.push([at - 0.2, 0.38], [at, 0.119], [stop, 0.119], [stop + 0.2, 0.38]);
    sample(audio[voices[i]], at, 0.9);
  });
  music(audio.disco, reunion, endingLength, [...gain, [endingLength - 1.39, 0.42], [endingLength, 0]]);
  for (const at of swings) {
    const vol = at === jackpot || at === 30.5 ? 1 : 0.45;
    sound(at - 0.18, 0.21, 482, 3160, 0.177 * vol, 'noise');
    sound(at, 0.26, 205, 58, 0.32 * vol);
    sound(at, 0.123, 2520, 610, 0.3 * vol, 'noise');
    sound(at + 0.025, 0.19, 590, 196, 0.14 * vol, 'triangle');
  }
  note(jackpot, 988, 0.2, 0.16);
  note(jackpot + 0.1, 1319, 0.96, 0.19);
  sample(audio[9], cheers + 0.071, 0.45, 0.86);
  sample(audio[9], cheers + 0.149, 0.38, 1.14);
  for (let i = 0; i < 75; i++)
    sound(cheers + i * 0.041, 0.113, 1240 + ((i * 787) % 1920), 756, 0.081 + 0.018 * (i % 3), 'noise');
  sound(cheers, 0.74, 230, 6300, 0.44, 'noise');
  [659, 784, 988, 1319].forEach((f, i) => note(43.29 + 0.138 * i, f, 1.4, 0.095));
}
