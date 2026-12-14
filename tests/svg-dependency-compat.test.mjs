import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// SVGO still loads its selector parser through CommonJS. Exercise the real
// Astro dependency path when updating the ESM-only patched parser.
const require = createRequire(import.meta.url);
const astroRequire = createRequire(require.resolve('astro'));
const { optimize } = astroRequire('svgo');

test('Astro SVG optimization preserves selectors with escaped punctuation', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>.icon\\:active{fill:red}</style><path class="icon:active" d="M0 0h10v10H0z"/></svg>';
  const result = optimize(svg);
  assert.match(result.data, /<path[^>]*style="fill:red"/);
  assert.doesNotMatch(result.data, /<style/);
});
