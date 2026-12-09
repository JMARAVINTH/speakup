// Builds everything inside www/: bundles Firebase + platform layer, copies the
// Capacitor runtime, the Android bridge and the font, so the app works offline.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

await build({
  entryPoints: ['src/platform.js'],
  bundle: true, minify: true, format: 'iife', target: ['es2020'],
  outfile: 'www/platform.js', legalComments: 'none'
});

const nm = 'node_modules';
mkdirSync('www/fonts', { recursive: true });
copyFileSync(`${nm}/@capacitor/core/dist/capacitor.js`, 'www/capacitor.js');
copyFileSync('src-native/native.js', 'www/native.js');
let css = '';
for (const w of [400, 500, 600, 700, 800]) {
  const f = `plus-jakarta-sans-latin-${w}-normal.woff2`;
  copyFileSync(`${nm}/@fontsource/plus-jakarta-sans/files/${f}`, `www/fonts/${f}`);
  css += `@font-face{font-family:"Plus Jakarta Sans";font-style:normal;font-weight:${w};font-display:swap;src:url(${f}) format("woff2")}\n`;
}
writeFileSync('www/fonts/fonts.css', css);
console.log('www/ built');
