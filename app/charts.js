// Charts drawn as plain SVG, no library: a donut for spending by category
// and grouped bars for the six-month income-versus-spending comparison.

export function donutChart(slices, size) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const circ = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let offset = 0.25 * circ; // start at the top
  const parts = slices.map((s) => {
    const len = (s.value / total) * circ;
    const el =
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" ` +
      `stroke-width="26" stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" ` +
      `stroke-dashoffset="${(-offset).toFixed(1)}"><title>${s.label}: ${s.text}</title></circle>`;
    offset += len;
    return el;
  });
  return (
    `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" ` +
    `role="img" aria-label="Spending by category donut chart">${parts.join('')}</svg>`
  );
}

export function monthBars(months, width, height) {
  const padLeft = 8;
  const padBottom = 24;
  const padTop = 26;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.08;
  const slot = (width - padLeft) / months.length;
  const barW = Math.min(22, slot * 0.28);
  const y = (v) => padTop + (height - padTop - padBottom) * (1 - v / max);
  const baseline = y(0);
  let svg = `<svg class="bars" viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Monthly income versus spending bar chart">`;
  for (let i = 0; i < months.length; i++) {
    const m = months[i];
    const x0 = padLeft + i * slot + slot / 2;
    const incH = baseline - y(m.income);
    const spH = baseline - y(m.spent);
    svg +=
      `<rect x="${(x0 - barW - 3).toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${incH.toFixed(1)}" rx="3" fill="#2f6b4f"><title>${m.month} income $${m.income.toLocaleString('en-US')}</title></rect>` +
      `<rect x="${(x0 + 3).toFixed(1)}" y="${y(m.spent).toFixed(1)}" width="${barW}" height="${spH.toFixed(1)}" rx="3" fill="#c98a2b"><title>${m.month} spending $${m.spent.toLocaleString('en-US')}</title></rect>` +
      `<text x="${x0.toFixed(1)}" y="${height - 6}" text-anchor="middle" class="bar-label">${m.month}</text>`;
    if (i === months.length - 1) {
      svg += `<text x="${(x0 - barW / 2 - 3).toFixed(1)}" y="${(y(m.income) - 6).toFixed(1)}" text-anchor="middle" class="bar-value">$${m.income.toLocaleString('en-US')}</text>`;
      svg += `<text x="${(x0 + barW / 2 + 3).toFixed(1)}" y="${(y(m.spent) - 6).toFixed(1)}" text-anchor="middle" class="bar-value">$${m.spent.toLocaleString('en-US')}</text>`;
    }
  }
  svg += `<line x1="${padLeft}" y1="${baseline}" x2="${width}" y2="${baseline}" class="bar-axis" />`;
  svg += '</svg>';
  return svg;
}

export function progressBar(percent, color) {
  const safe = Math.max(0, Math.min(100, percent));
  return (
    `<div class="bar-track" role="progressbar" aria-valuenow="${Math.round(safe)}" aria-valuemin="0" aria-valuemax="100">` +
    `<div class="bar-fill" style="width:${safe.toFixed(1)}%;background:${color}"></div></div>`
  );
}
