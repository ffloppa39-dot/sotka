import { strict as assert } from 'node:assert';
import { createShift, duration, locationOf, pulse, tick } from '../src/shiftRules.js';

function advance(s, seconds) {
  for (let i = 0; i < seconds * 60 && !s.result; i++) tick(s, 1 / 60);
}
for (const id of [0, 1, 2, 3]) {
  const wing = id === 1 || id === 2;
  for (const defend of [true, false]) {
    const s = createShift(),
      a = s.actors[id];
    a.index = a.path.length - 1;
    a.time = 3;
    const side = locationOf(a) - 10;
    (wing === defend ? s.lights : s.doors)[side] = true;
    advance(s, 3.25);
    if (defend) {
      assert.equal(a.visits, 1);
      assert.equal(a.index, 0);
      assert.equal(s.result, '');
    } else {
      assert.equal(s.result, 'lost');
      assert.equal(s.intruder, id);
    }
  }
}
const pad = createShift();
assert(!pulse(pad));
pad.tablet = true;
pad.cam = 6;
const seat = pad.actors[3];
advance(pad, 10);
assert.equal(seat.time, 29);
const grek = pad.actors[0];
assert.equal(locationOf(grek), 8);
pad.cam = 8;
const old = pad.energy;
assert(pulse(pad));
assert.equal(pad.energy, old - 3);
assert.equal(locationOf(grek), 2);
assert(!pulse(pad));
assert.equal(pad.energy, old - 3);
const dawn = createShift();
dawn.elapsed = duration - 2;
dawn.energy = 0.01;
advance(dawn, 3);
assert.equal(dawn.result, 'won');
console.log('both defences for all four guests, watched seat, flash, battery and dawn OK');
