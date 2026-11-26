// Hand-drawn SVG charts. No library: each function returns an SVG string
// sized by its viewBox, so charts stay crisp on desktop and phone.
import { esc, moneyShort } from './state.js';

export function donutChart(slices, centerLabel, centerValue) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const r = 70;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const arcs = slices.map((s) => {
    const frac = s.value / total;
    const dash = Math.max(frac * circumference - 2, 0);
    const arc = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${s.color}" stroke-width="26"
      stroke-dasharray="${dash.toFixed(1)} ${circumference.toFixed(1)}"
      stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 90 90)"><title>${esc(s.label)}: ${moneyShort(s.value)}</title></circle>`;
    offset += frac * circumference;
    return arc;
  }).join('');
  return `<svg viewBox="0 0 180 180" class="donut" role="img" aria-label="${esc(centerLabel)}">
    <circle cx="90" cy="90" r="${r}" fill="none" stroke="#e8e2d6" stroke-width="26"></circle>
    ${arcs}
    <text x="90" y="86" text-anchor="middle" class="donut-value">${esc(centerValue)}</text>
    <text x="90" y="104" text-anchor="middle" class="donut-label">${esc(centerLabel)}</text>
  </svg>`;
}

export function monthlyBars(rows) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent))) * 1.1;
  const width = 560;
  const height = 220;
  const base = height - 28;
  const slot = width / rows.length;
  const barW = Math.min(26, slot / 3);
  const parts = rows.map((row, i) => {
    const cx = slot * i + slot / 2;
    const incomeH = (row.income / max) * (base - 18);
    const spentH = (row.spent / max) * (base - 18);
    return `
      <rect x="${(cx - barW - 2).toFixed(1)}" y="${(base - incomeH).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="3" class="bar-income"><title>${row.month} income ${moneyShort(row.income)}</title></rect>
      <rect x="${(cx + 2).toFixed(1)}" y="${(base - spentH).toFixed(1)}" width="${barW}" height="${spentH.toFixed(1)}" rx="3" class="bar-spent"><title>${row.month} spent ${moneyShort(row.spent)}</title></rect>
      <text x="${cx}" y="${height - 8}" text-anchor="middle" class="chart-axis">${row.month}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="Income and spending by month">
    <line x1="0" y1="${base}" x2="${width}" y2="${base}" class="chart-base"></line>${parts}
  </svg>`;
}

export function progressBar(spent, planned) {
  const pct = planned > 0 ? Math.min((spent / planned) * 100, 100) : 0;
  const over = spent > planned;
  return `<div class="progress${over ? ' progress-over' : ''}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100">
    <span style="width:${pct.toFixed(1)}%"></span></div>`;
}
