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
    <circle cx="90" cy="90" r="${r}" fill="none" stroke="#e3e8e2" stroke-width="26"></circle>
    ${arcs}
    <text x="90" y="86" text-anchor="middle" class="donut-value">${esc(centerValue)}</text>
    <text x="90" y="104" text-anchor="middle" class="donut-label">${esc(centerLabel)}</text>
  </svg>`;
}

// The money river: one horizontal band split by where November income went.
export function flowRiver(parts) {
  const total = parts.reduce((sum, p) => sum + Math.max(p.value, 0), 0) || 1;
  const width = 720;
  const height = 68;
  let x = 0;
  const segments = parts.map((p) => {
    const w = (Math.max(p.value, 0) / total) * width;
    const seg = `<rect x="${x.toFixed(1)}" y="6" width="${Math.max(w - 2, 0).toFixed(1)}" height="30" rx="4" fill="${p.color}"><title>${esc(p.label)}: ${moneyShort(p.value)}</title></rect>`;
    x += w;
    return seg;
  }).join('');
  let lx = 0;
  const labels = parts.map((p, i) => {
    const w = (Math.max(p.value, 0) / total) * width;
    const show = w > 40;
    const text = show
      ? `<text x="${(lx + w / 2).toFixed(1)}" y="${i % 2 === 0 ? 50 : 64}" text-anchor="middle" class="river-label">${esc(p.label)} ${moneyShort(p.value)}</text>`
      : '';
    lx += w;
    return text;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="river" role="img" aria-label="Where November income went">${segments}${labels}</svg>`;
}

// Progress bar with a pace marker: the tick shows where spending "should" be
// by today if the plan were spent evenly across the month.
export function paceBar(spent, planned, pace) {
  const pct = planned > 0 ? Math.min((spent / planned) * 100, 100) : 0;
  const over = spent > planned;
  const tick = Math.min(pace * 100, 100);
  return `<div class="progress${over ? ' progress-over' : ''}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100">
    <span style="width:${pct.toFixed(1)}%"></span><i class="pace-tick" style="left:${tick.toFixed(1)}%"></i></div>`;
}

export function progressBar(spent, planned) {
  return paceBar(spent, planned, 1);
}

// Eleven months of income against spending, as two lines with the saved
// gap shaded between them.
export function trendLines(rows) {
  const width = 560;
  const height = 205;
  const base = height - 30;
  const top = 16;
  const pad = 22;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent))) * 1.08;
  const stepX = (width - pad * 2) / (rows.length - 1);
  const x = (i) => pad + i * stepX;
  const y = (v) => base - (v / max) * (base - top);
  const line = (key) => rows.map((r, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(r[key]).toFixed(1)}`).join(' ');
  const gap = `${line('income')} ` + rows.slice().reverse().map((r, i) => `L${x(rows.length - 1 - i).toFixed(1)},${y(r.spent).toFixed(1)}`).join(' ') + ' Z';
  const dots = rows.map((r, i) => `
    <circle cx="${x(i).toFixed(1)}" cy="${y(r.income).toFixed(1)}" r="3" class="dot-income"><title>${r.month} income ${moneyShort(r.income)}</title></circle>
    <circle cx="${x(i).toFixed(1)}" cy="${y(r.spent).toFixed(1)}" r="3" class="dot-spent"><title>${r.month} spent ${moneyShort(r.spent)}</title></circle>
    <text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="${i === 0 ? 'start' : i === rows.length - 1 ? 'end' : 'middle'}" class="chart-axis">${r.month}</text>`).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="trend" role="img" aria-label="Income and spending, January to November">
    <path d="${gap}" class="trend-gap"></path>
    <path d="${line('income')}" class="line-income"></path>
    <path d="${line('spent')}" class="line-spent"></path>
    <line x1="0" y1="${base}" x2="${width}" y2="${base}" class="chart-base"></line>${dots}
  </svg>`;
}

export function weeklyBars(weeks) {
  const width = 560;
  const height = 190;
  const base = height - 30;
  const max = Math.max(...weeks.map((w) => w.spent)) * 1.15 || 1;
  const slot = width / weeks.length;
  const barW = Math.min(72, slot / 2);
  const parts = weeks.map((w, i) => {
    const cx = slot * i + slot / 2;
    const h = (w.spent / max) * (base - 24);
    return `
      <rect x="${(cx - barW / 2).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="4" class="bar-spent"><title>${w.label}: ${moneyShort(w.spent)}</title></rect>
      <text x="${cx}" y="${(base - h - 6).toFixed(1)}" text-anchor="middle" class="chart-value">${moneyShort(w.spent)}</text>
      <text x="${cx}" y="${height - 8}" text-anchor="middle" class="chart-axis">${w.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="Spending by week of November">
    <line x1="0" y1="${base}" x2="${width}" y2="${base}" class="chart-base"></line>${parts}
  </svg>`;
}

// A strip of the next fourteen days; each due bill is a dot sized by amount.
export function billCalendar(bills, todayIso) {
  const start = new Date(todayIso + 'T00:00:00');
  const days = [];
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(start.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const due = bills.filter((b) => !b.paid && b.due === iso);
    days.push({ iso, day: d.getDate(), dow: d.toLocaleDateString('en-US', { weekday: 'narrow' }), due });
  }
  const cells = days.map((d) => {
    const total = d.due.reduce((sum, b) => sum + b.amount, 0);
    const names = d.due.map((b) => esc(b.name)).join(', ');
    return `<div class="cal-day${d.due.length ? ' cal-due' : ''}"${d.due.length ? ` title="${names}: ${moneyShort(total)}"` : ''}>
      <span class="cal-dow">${d.dow}</span><b>${d.day}</b>
      ${d.due.length ? `<span class="cal-amt">${moneyShort(total)}</span>` : '<span class="cal-amt cal-none">·</span>'}
    </div>`;
  }).join('');
  return `<div class="cal-strip" role="img" aria-label="Bills due in the next fourteen days">${cells}</div>`;
}
