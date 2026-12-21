// The second song has a 145 BPM pulse. Its first downbeat is 100 ms into our cut.
export const finale = 74.5;
export const beat = 60 / 145;
export const down = (n) => finale + 0.1 + n * beat;
export const hit = down(16);
// The descending mallet hits the number candles before reaching the icing.
export const candlesOff = hit - .139;
export const smash = down(20);
export const escapeAt = down(27);
export const endAt = down(40);
export const endingLength = 45.4;
