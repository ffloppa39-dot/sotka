export function effects({ ctx, master, noise, track }) {
  function tone(f, to, length, amp, type = 'sine', pan = 0, wait = 0) {
    const start = ctx.currentTime + wait;
    const n = type === 'noise';
    const source = track(n ? ctx.createBufferSource() : ctx.createOscillator());
    const voice = n ? ctx.createBiquadFilter() : source;
    if (n) {
      source.buffer = noise;
      source.loop = true;
      voice.type = 'bandpass';
      voice.Q.value = 0.83;
      source.connect(voice);
    } else source.type = type;
    voice.frequency.setValueAtTime(f, start);
    voice.frequency.exponentialRampToValueAtTime(to, start + length);
    const gain = ctx.createGain(),
      stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(amp, start + Math.min(0.027, 0.23 * length));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    voice.connect(gain).connect(stereo).connect(master);
    source.start(start);
    source.stop(start + length + 0.02);
  }
  return (event, side) => {
    const p = side === undefined ? 0 : side ? 0.78 : -0.78;
    switch (event) {
      case 'cam':
        tone(1340, 350, 0.125, 0.13, 'noise');
        tone(780, 890, 0.074, 0.08);
        break;
      case 'light':
        tone(460, 138, 0.082, 0.14, 'square', p);
        break;
      case 'door':
        tone(550, 45, 0.4, 0.29, 'noise', p);
        tone(128, 32, 0.34, 0.36, 'triangle', p, 0.152);
        break;
      case 'repel':
        tone(260, 765, 0.28, 0.11, 'sine', p);
        tone(590, 1190, 0.23, 0.09, 'sine', p, 0.126);
        break;
      case 'knock':
        for (const d of [0, 0.255, 0.51]) {
          tone(149, 38, 0.31, 0.43, 'triangle', p, d);
          tone(1290, 182, 0.17, 0.27, 'noise', p, d);
        }
        break;
      case 'wing':
        for (let i = 0; i < 7; i++) tone(3300, 255, 0.26, 0.19, 'noise', p, i * 0.141);
        tone(512, 247, 0.69, 0.115, 'sine', p);
        break;
      case 'pulse':
        tone(2600, 51, 0.42, 0.43, 'noise');
        tone(1630, 113, 0.49, 0.109);
        break;
      case 'step':
        tone(112, 39, 0.26, 0.21, 'sine', p);
        tone(790, 130, 0.22, 0.092, 'noise', p);
        break;
      case 'out':
        tone(136, 28, 1.58, 0.22, 'sawtooth');
        break;
      case 'alarm':
        tone(159, 560, 0.9, 0.096, 'triangle');
        tone(63, 39, 1.48, 0.32);
        break;
      case 'hum':
        tone(58, 56, 4.7, 0.049);
        tone(218, 141, 4, 0.024, 'noise');
        break;
      case 'scare':
        tone(3210, 174, 0.87, 0.49, 'noise');
        tone(491, 65, 1, 0.177, 'sawtooth');
        tone(102, 24, 1.13, 0.29, 'triangle');
        break;
    }
  };
}
