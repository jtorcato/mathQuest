const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function renderFractionBars(num, den) {
  const units = Math.max(1, Math.ceil(num / den));
  const barWidth = 220;
  const barHeight = 32;
  const gap = 10;
  const totalHeight = units * barHeight + (units - 1) * gap + 8;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${barWidth + 8} ${totalHeight}`,
    class: 'visual-svg',
    role: 'img',
    'aria-label': `Representación visual de fracción con ${num} partes coloreadas de bloques divididos en ${den}`,
  });

  let remaining = num;
  for (let u = 0; u < units; u++) {
    const y = 4 + u * (barHeight + gap);
    const cellW = barWidth / den;
    for (let i = 0; i < den; i++) {
      const filled = remaining > 0;
      if (filled) remaining -= 1;
      svg.appendChild(
        svgEl('rect', {
          x: 4 + i * cellW,
          y,
          width: cellW,
          height: barHeight,
          rx: 4,
          fill: filled ? '#54d9d2' : '#223254',
          stroke: '#0d1427',
          'stroke-width': 2,
        })
      );
    }
  }

  return svg;
}

function renderFractionPies(num, den) {
  const units = Math.max(1, Math.ceil(num / den));
  const radius = 42;
  const cxStep = 104;
  const width = units * cxStep + 8;
  const height = 96;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    class: 'visual-svg pie',
    role: 'img',
    'aria-label': `Representación circular de fracción con ${num} sectores coloreados de círculos divididos en ${den}`,
  });

  let remaining = num;
  for (let u = 0; u < units; u++) {
    const cx = 56 + u * cxStep;
    const cy = 48;

    for (let i = 0; i < den; i++) {
      const filled = remaining > 0;
      if (filled) remaining -= 1;

      const startAngle = (i / den) * Math.PI * 2 - Math.PI / 2;
      const endAngle = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
      const x1 = cx + radius * Math.cos(startAngle);
      const y1 = cy + radius * Math.sin(startAngle);
      const x2 = cx + radius * Math.cos(endAngle);
      const y2 = cy + radius * Math.sin(endAngle);
      const largeArc = 1 / den > 0.5 ? 1 : 0;

      const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      svg.appendChild(
        svgEl('path', {
          d,
          fill: filled ? '#9b8cff' : '#223254',
          stroke: '#0d1427',
          'stroke-width': 2,
        })
      );
    }
  }

  return svg;
}

export function renderQuestionVisual(visual) {
  if (!visual || typeof visual !== 'object') return null;
  if (visual.type === 'fraction-bar') {
    return renderFractionBars(visual.num, visual.den);
  }
  if (visual.type === 'fraction-pie') {
    return renderFractionPies(visual.num, visual.den);
  }
  return null;
}
