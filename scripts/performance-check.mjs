import { statSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const assetsDir = join(process.cwd(), 'dist', 'assets');
const files = readdirSync(assetsDir);

const jsFiles = files.filter((file) => file.endsWith('.js'));
const cssFiles = files.filter((file) => file.endsWith('.css'));

const jsBytes = jsFiles.reduce((sum, file) => sum + statSync(join(assetsDir, file)).size, 0);
const cssBytes = cssFiles.reduce((sum, file) => sum + statSync(join(assetsDir, file)).size, 0);
const gzJsBytes = jsFiles.reduce((sum, file) => sum + gzipSync(readFileSync(join(assetsDir, file))).length, 0);
const gzCssBytes = cssFiles.reduce((sum, file) => sum + gzipSync(readFileSync(join(assetsDir, file))).length, 0);

const limits = {
  jsBytes: 360 * 1024,
  cssBytes: 80 * 1024,
  gzJsBytes: 120 * 1024,
  gzCssBytes: 40 * 1024
};

const report = {
  jsKB: Math.round(jsBytes / 1024),
  cssKB: Math.round(cssBytes / 1024),
  gzipJsKB: Math.round(gzJsBytes / 1024),
  gzipCssKB: Math.round(gzCssBytes / 1024)
};

console.log('Performance budget report:', report);

for (const [key, limit] of Object.entries(limits)) {
  const actual = { jsBytes, cssBytes, gzJsBytes, gzCssBytes }[key];
  if (actual > limit) {
    throw new Error(`${key} ${actual} exceeds budget ${limit}`);
  }
}
