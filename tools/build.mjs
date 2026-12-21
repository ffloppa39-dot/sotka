import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (file) => readFileSync(file, 'utf8');
const inline = (file, mime) =>
  'data:' + mime + ';base64,' + readFileSync('assets/' + file).toString('base64');
const lines = JSON.parse(read('src/lines.json'));
const toast = JSON.parse(read('src/toast.json')).map((_, i) => 'toast' + i);
const audio = Object.fromEntries(
  ['disco', 'grek', 'finale', ...lines.keys(), ...toast].map((id) => [
    id,
    inline('audio/' + id + '.mp3', 'audio/mpeg'),
  ]),
);
const css = (read('src/party.css') + '\n' + read('src/watch.css')).replace(
  /url\((fonts\/[^)]+)\)/g,
  (_, path) => 'url(' + inline(path, 'font/woff2') + ')',
);
const code = await build({
  entryPoints: ['src/party.js'],
  bundle: true,
  write: false,
  minify: true,
  target: 'es2020',
  format: 'iife',
  legalComments: 'inline',
});
const html = read('src/party.html')
  .replace('<!-- watch -->', () => read('src/watch.html'))
  .replace('<!-- styles -->', () => '<style>' + css + '</style>')
  .replace(
    '<!-- bundle -->',
    () =>
      '<script>const SOUNDS=' +
      JSON.stringify(audio) +
      ';' +
      code.outputFiles[0].text.replaceAll('</script', '<\\/script') +
      '</script>',
  )
  .replace('<!-- licenses -->', () =>
    ['vendor/THREE', 'fonts/russo-one', 'fonts/press-start-2p']
      .map((f) => '<!-- ' + read('assets/' + f + '-LICENSE.txt').replaceAll('--', '—') + ' -->')
      .join('\n'),
  );
writeFileSync('index.html', html);
console.log('index.html · ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB');
