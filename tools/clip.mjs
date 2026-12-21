// Optional MP4 review copy of the cutscene. Render the actual game and mix offline,
// keeping subtitles, Web Audio and camera motion locked even on slow machines.
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { endAt, endingLength } from '../src/cues.js';

const ending = process.argv.includes('--ending');
const output = resolve(
  process.argv.slice(2).find((a) => a !== '--ending') || (ending ? 'sotka-ending.mp4' : 'sotka-intro.mp4'),
);
if (existsSync(output)) throw new Error('Choose a new output filename');
const start = 0,
  fps = 25,
  rate = 44100;
// Hold the exit shot until the last line has finished. The game returns control earlier.
const count = Math.ceil(((ending ? endingLength : endAt) - start) * fps);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
  args: ['--enable-unsafe-swiftshader'],
});
const temp = mkdtempSync(join(tmpdir(), 'sotka-clip-'));
const pcm = join(temp, 'mix.pcm');
let encoder;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(
    ({ rate, seconds }) => {
      window.AudioContext = class extends OfflineAudioContext {
        constructor() {
          super(2, Math.ceil(rate * seconds), rate);
          window.mix = this;
        }
        resume() {
          return Promise.resolve();
        }
      };
    },
    { rate, seconds: count / fps },
  );
  await page.goto(new URL('../index.html#qa', import.meta.url).href);
  await page.waitForFunction(() => window.qa || !document.querySelector('#error').hidden);
  const audio = await page.evaluate(
    async ({ start, ending }) => {
      if (ending) qa.ending(start);
      else qa.seek(start);
      const data = await mix.startRendering();
      const left = data.getChannelData(0),
        right = data.getChannelData(1);
      const stereo = new Int16Array(left.length * 2);
      for (let i = 0; i < left.length; i++) {
        stereo[i * 2] = Math.max(-1, Math.min(1, left[i])) * 32767;
        stereo[i * 2 + 1] = Math.max(-1, Math.min(1, right[i])) * 32767;
      }
      const bytes = new Uint8Array(stereo.buffer);
      const blocks = [];
      for (let i = 0; i < bytes.length; i += 24576)
        blocks.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))));
      return blocks.join('');
    },
    { start, ending },
  );
  writeFileSync(pcm, Buffer.from(audio, 'base64'));
  await page.addStyleTag({ content: '.controls,#dot {display:none!important} #bars {transition:none}' });
  const cdp = await page.context().newCDPSession(page);
  encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-n',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-f',
      's16le',
      '-ar',
      String(rate),
      '-ac',
      '2',
      '-i',
      pcm,
      '-vf',
      ending ? 'fade=t=out:st=44.7:d=0.68' : 'fade=t=out:st=89.9:d=1.15',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'veryfast',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-movflags',
      '+faststart',
      output,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  );
  const exit = once(encoder, 'close');
  for (let i = 0; i < count; i++) {
    await page.evaluate(
      ({ t, dt, ending }) => {
        // Follow the speaker on the way to the kitchen for the non-interactive cut.
        const u = Math.max(0, Math.min(1, (t - 24.4) / 2.3));
        const pan = 0.012 - 1.49 * u * u * (3 - 2 * u) - 0.21 * Math.max(0, Math.min(1, (t - 28) / 2.1));
        if (ending) qa.endingStill(t);
        else qa.still(t, dt, pan);
        if (!ending && t === 0 && qa.state().view[2] < 3) throw new Error('Initial camera was not reset');
        for (const a of document.getAnimations()) {
          a.pause();
          a.currentTime = t * 1000;
        }
      },
      { t: start + i / fps, dt: 1 / fps, ending },
    );
    if (errors.length) throw new Error(errors.join('\n'));
    const frame = await cdp.send('Page.captureScreenshot', {
      format: 'jpeg',
      quality: 95,
      optimizeForSpeed: true,
    });
    if (!encoder.stdin.write(Buffer.from(frame.data, 'base64'))) await once(encoder.stdin, 'drain');
    if (i % 250 === 0) console.log(i, '/', count);
  }
  encoder.stdin.end();
  const [code] = await exit;
  if (code) throw new Error('FFmpeg exited ' + code);
  console.log(output);
} finally {
  if (encoder?.exitCode === null) encoder.kill();
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
