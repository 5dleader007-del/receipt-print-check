'use strict';
(() => {
  const el = id => document.getElementById(id);
  const selected = name => document.querySelector(`input[name="${name}"]:checked`).value;
  const width = el('width');
  const shift = el('shift');
  const paper = el('paper');
  let current;

  function draw(reset = false) {
    const roll = Number(selected('roll'));
    const mode = selected('mode');
    width.max = roll;
    if (reset) width.value = PrintSheet.defaults[roll];
    const limit = (roll - Number(width.value)) / 2;
    const newShift = reset ? 0 : Math.max(-limit, Math.min(limit, Number(shift.value)));
    shift.min = -limit;
    shift.max = limit;
    shift.value = newShift;
    shift.disabled = !limit;
    current = PrintSheet.render({ roll, mode, width: Number(width.value), shift: newShift });
    const { height, left, right, svg } = current;
    paper.innerHTML = svg;
    paper.style.setProperty('--roll', roll + 'mm');
    paper.style.setProperty('--screen', (roll * 4) + 'px');
    el('printSize').textContent = `@page { size: ${roll}mm ${height}mm; margin: 0; }`;
    el('widthValue').textContent = width.value + ' mm';
    el('shiftValue').textContent = newShift ? Math.abs(newShift) + ' mm ' + (newShift > 0 ? 'right' : 'left') : 'Centred';
    el('edges').textContent = `Left ${left} mm   ·   Right ${right} mm`;
    el('dimensions').textContent = `${roll} × ${height} mm`;
    el('caption').textContent = PrintSheet.labels[mode] + '   /   ' + current.width + ' mm print area';
    el('hint').textContent = `Choose ${roll} mm paper, 100% scale and no margins. Turn off headers and footers.`;
  }

  document.querySelectorAll('input[type=radio]').forEach(radio =>
    radio.addEventListener('change', () => draw(radio.name === 'roll')));
  for (const input of [width, shift]) input.addEventListener('input', () => draw());
  el('reset').onclick = () => draw(true);
  el('print').onclick = () => window.print();
  el('save').onclick = () => {
    const file = new Blob([current.svg], { type: 'image/svg+xml;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `print-check-${current.mode}-${current.roll}mm.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  };
  el('measured').oninput = event => {
    const field = event.target;
    const reading = PrintSheet.measure(field.valueAsNumber);
    el('advice').textContent = !reading
      ? (field.value || field.validity.badInput ? 'Enter a measurement between 0.1 and 200 mm.' : '')
      : `Printed at ${reading.scale}% of target. ` + (reading.near
        ? 'Within 0.5 mm of the target. Check both edges next.'
        : 'Disable Fit to page, check the roll size and print again at 100%.');
  };
  draw(true);
  el('save').disabled = el('print').disabled = false;
})();
