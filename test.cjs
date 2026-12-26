'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { layout, measure, render } = require('./sheet.js');

test('common roll presets include the expected side margins', () => {
  const narrow = layout({ roll: 58 });
  const wide = layout({ roll: 80 });
  assert.deepEqual([narrow.left, narrow.width, narrow.right], [5, 48, 5]);
  assert.deepEqual([wide.left, wide.width, wide.right], [4, 72, 4]);
});

test('all half-millimetre adjustments stay on the paper', () => {
  for (const roll of [58, 80]) {
    for (let width = 44; width <= roll; width++) {
      const limit = (roll - width) / 2;
      for (let shift = 0 - limit; shift <= limit; shift += 0.5) {
        const { left, right } = layout({ roll, width, shift });
        assert.ok(left >= 0 && right >= 0);
        assert.equal(left + width + right, roll);
        assert.equal(left - right, shift * 2);
      }
    }
  }
});

test('invalid inputs cannot introduce markup or move the content off paper', () => {
  for (const bad of [{roll:60}, {width:43}, {width:NaN}, {width:59,roll:58},
      {shift:4.5}, {shift:-5}, {shift:0.2}, {mode:'constructor'}, {mode:'<script>'}]) {
    assert.throws(() => render(bad), RangeError);
  }
});

test('nominal SVG dimensions match physical size in every layout', () => {
  for (const roll of [58, 80]) {
    for (const mode of ['test', 'customer', 'kitchen']) {
      for (const width of [44, roll - 1, roll]) {
        const { svg, height } = render({ roll, width, mode });
        assert.ok(svg.includes(`width="${roll}mm" height="${height}mm" viewBox="0 0 ${roll} ${height}"`));
        assert.doesNotMatch(svg, /<script|href=|<image|<foreignObject/i);
        for (const [, x, y, w, h] of svg.matchAll(/<rect x="([-.\d]+)" y="([-.\d]+)" width="([.\d]+)" height="([.\d]+)"/g)) {
          assert.ok(+x >= 0 && +x + +w <= width + 1e-6);
          assert.ok(+y >= 0 && +y + +h <= height);
        }
      }
    }
  }
});

test('a 40 mm ruler has 41 ticks and the box measures 10 mm', () => {
  for (const roll of [58, 80]) {
    const { svg } = render({ roll });
    const positions = Array.from(svg.matchAll(/<rect x="([.\d]+)" y="[.\d]+" width="0\.2"/g), m => +m[1]);
    assert.equal(positions.length, 41);
    assert.equal(positions.at(-1) - positions[0], 40);
    assert.match(svg, /width="10" height="10"/);
  }
});

test('kitchen samples omit prices and payment details', () => {
  const kitchen = render({ mode: 'kitchen' }).svg;
  assert.match(kitchen, /No onions/);
  assert.doesNotMatch(kitchen, /PKR|Cash|Discount|Change|TOTAL|1,000/);
  const customer = render({ mode: 'customer' }).svg;
  assert.match(customer, /1,000/);
  assert.match(customer, /Change/);
  for (const sheet of [kitchen, customer]) assert.match(sheet, /NOT AN ORDER/);
});

test('measured print scale is relative to the 40 mm ruler', () => {
  assert.deepEqual(measure(40), { scale: 100, near: true });
  assert.deepEqual(measure(38), { scale: 95, near: false });
  assert.deepEqual(measure(40.5), { scale: 101.3, near: true });
  for (const invalid of [0, -1, 201, NaN, Infinity, '40']) assert.equal(measure(invalid), null);
});
