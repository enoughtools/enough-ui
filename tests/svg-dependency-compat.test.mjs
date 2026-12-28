import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// SVGO still loads its selector parser through CommonJS. Exercise the real
// Astro dependency path when updating the patched parser and DOM utilities.
const require = createRequire(import.meta.url);
const astroRequire = createRequire(require.resolve('astro'));
const { optimize } = astroRequire('svgo');

test('Astro SVG optimization preserves selectors with escaped punctuation', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style>.icon\\:active{fill:red}</style><path class="icon:active" d="M0 0h10v10H0z"/></svg>';
  const result = optimize(svg);
  assert.match(result.data, /<path[^>]*style="fill:red"/);
  assert.doesNotMatch(result.data, /<style/);
});

test('Astro SVG structural selectors preserve parent and sibling relationships', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><style>.group > rect:first-child{fill:red}.group > rect + circle{fill:blue}</style><g class="group"><rect width="10" height="10"/><circle r="5"/></g></svg>';
  const result = optimize(svg, { plugins: [{ name: 'inlineStyles', params: { onlyMatchedOnce: false } }] });
  assert.match(result.data, /<rect[^>]*style="fill:red"/);
  assert.match(result.data, /<circle[^>]*style="fill:blue"/);
  assert.doesNotMatch(result.data, /<style/);
});
