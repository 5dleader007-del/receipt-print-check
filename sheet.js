/* One SVG unit equals one millimetre. No fonts, scripts or images are fetched. */
'use strict';

const PrintSheet = (() => {
  const defaults = { 58: 48, 80: 72 };
  const labels = { test: 'Calibration', customer: 'Customer', kitchen: 'Kitchen' };

  function layout({ roll = 80, width = defaults[roll], shift = 0, mode = 'test' } = {}) {
    if (![58, 80].includes(roll) || !Object.hasOwn(labels, mode)) {
      throw new RangeError('Unknown roll or test sheet');
    }
    if (!Number.isInteger(width) || width < 44 || width > roll) {
      throw new RangeError('Choose a print width from 44 mm to the paper width.');
    }
    const limit = (roll - width) / 2;
    if (!Number.isInteger(2 * shift) || Math.abs(shift) > limit) {
      throw new RangeError('Keep both edges on the paper.');
    }
    return { roll, width, mode, shift, left: limit + shift, right: limit - shift,
      columns: Math.floor((width - 2) / 1.45) };
  }

  function measure(mm) {
    if (!Number.isFinite(mm) || mm < 0.1 || mm > 200) return null;
    return { scale: Math.round(mm * 25) / 10, near: Math.abs(mm - 40) <= 0.5 };
  }

  function render(options) {
    const frame = layout(options);
    const { roll, width: w, left, columns, mode } = frame;
    const mid = w / 2;
    const parts = [];
    const num = n => Number(n.toFixed(3));
    const rect = (x, y, width, height, color = '#000') =>
      parts.push(`<rect x="${num(x)}" y="${y}" width="${num(width)}" height="${height}" fill="${color}"/>`);
    // Only fixed strings and validated geometry are used to build the drawing.
    function text(x, y, value, size = 3, anchor = 'middle', bold = false, fit = 0) {
      const length = fit ? ` textLength="${num(fit)}" lengthAdjust="spacingAndGlyphs"` : '';
      parts.push(`<text x="${num(x)}" y="${y}" font-size="${size}" text-anchor="${anchor}" font-weight="${bold ? 700 : 400}"${length}>${value}</text>`);
    }
    function pair(y, a, b, size = 3, bold = false) {
      text(1, y, a, size, 'start', bold);
      text(w - 1, y, b, size, 'end', bold);
    }
    function rule(y) { rect(0, y, w, 0.32); }
    function dashes(y) {
      parts.push(`<path d="M0 ${y}H${w}" fill="none" stroke="#000" stroke-width=".26" stroke-dasharray="1.1 .8"/>`);
    }
    function calibration() {
      rect(0, 4, 0.6, 10);
      rect(w - 0.6, 4, 0.6, 10);
      text(mid, 8.5, 'PRINT CHECK', 4.6, 'middle', true);
      text(mid, 13.2, `${roll} mm / ${w} mm ink`, 2.9);
      rule(16);
      pair(21, 'L', 'R', 3, true);
      text(mid, 21, 'EDGE CHECK', 3, 'middle', true);
      for (let i = 0; i <= 5; i++) {
        rect(i, 23, 0.3, 5 - i * 0.55);
        rect(w - 0.3 - i, 23, 0.3, 5 - i * 0.55);
      }
      text(mid, 27, '6 marks per side', 2.65);
      dashes(31);
      text(mid, 36.5, '40 mm RULER', 3.3, 'middle', true);
      const start = mid - 20;
      rect(start, 42, 40, 0.22);
      for (let i = 0; i <= 40; i++) {
        const tick = i % 10 === 0 ? 4 : i % 5 === 0 ? 2.7 : 1.45;
        rect(start + i - 0.1, 42 - tick, 0.2, tick);
        if (i % 10 === 0) text(start + i, 45.5, i, 2.4);
      }
      dashes(49);
      rect(1, 52.5, 10, 10);
      rect(1.35, 52.85, 9.3, 9.3, '#fff');
      text(6, 58.6, '10', 3.3, 'middle', true);
      const sw = (w - 16) / 4;
      ['#bfbfbf', '#808080', '#404040', '#000'].forEach((color, i) => {
        rect(15 + i * sw, 52.5, sw - 0.38, 6.4, color);
        text(15 + (i + 0.5) * sw, 62.4, (i + 1) * 25, 2.4);
      });
      pair(67, '10 mm box', 'Tone %', 2.6);
      dashes(70.5);
      text(mid, 75.2, `${columns} COLUMNS`, 3, 'middle', true);
      const digits = '1234567890'.repeat(6).slice(0, columns);
      text(mid, 80.3, digits, 2.4, 'middle', false, w - 2);
      text(mid, 84.6, 'M'.repeat(columns), 2.4, 'middle', false, w - 2);
      rule(88);
      text(mid, 93, 'Aa Bb 01 23 45 67 89', 3, 'middle', true);
      text(mid, 98, 'Small text / 0123456789', 2.4);
      dashes(102);
      text(mid, 107, 'END OF TEST', 2.8, 'middle', true);
      return 112;
    }

    function receipt(kitchen) {
      text(mid, 9, kitchen ? 'KITCHEN' : 'SAMPLE CAFE', 4.6, 'middle', true);
      text(mid, 14, 'TEST / NOT AN ORDER', 2.7);
      rule(17);
      pair(23, '#0042', 'Takeaway', 3.7, true);
      dashes(26);
      if (kitchen) {
        text(1, 35, '2x  Veg wrap', 4.6, 'start', true);
        text(1, 41, '    No onions', 3.5, 'start');
        dashes(45);
        text(1, 53, '1x  Iced tea', 4.6, 'start', true);
        text(1, 59, '    No ice', 3.5, 'start');
        rule(64);
        pair(71, '3 items', '#0042', 3.5, true);
        text(mid, 78, 'SAMPLE ONLY', 2.8);
        return 84;
      }
      pair(32, 'ITEM', 'PKR', 3, true);
      pair(38, '2 x Veg wrap', '900');
      pair(44, '1 x Iced tea', '200');
      dashes(48);
      pair(54, 'Subtotal', '1,100');
      pair(60, 'Discount', '-100');
      rule(64);
      pair(72, 'TOTAL', '1,000', 4.6, true);
      pair(80, 'Cash', '1,500');
      pair(86, 'Change', '500');
      dashes(90);
      text(mid, 96, 'SAMPLE ONLY', 2.8);
      return 102;
    }

    const height = mode === 'test' ? calibration() : receipt(mode === 'kitchen');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${roll}mm" height="${height}mm" viewBox="0 0 ${roll} ${height}" role="img" aria-label="${labels[mode]} test sheet for a ${roll} mm roll">
<title>${labels[mode]} / ${roll} mm</title>
<rect width="${roll}" height="${height}" fill="white"/>
<g transform="translate(${left} 0)" font-family="Consolas, 'Liberation Mono', monospace" fill="#000">
${parts.join('\n')}
</g></svg>`;
    return { ...frame, height, svg };
  }
  return { defaults, labels, layout, measure, render };
})();

if (typeof module !== 'undefined') module.exports = PrintSheet;
