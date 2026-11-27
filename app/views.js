// Page renderers. Each returns HTML for the #view region; main.js wires
// the buttons and forms. The Overview opens with the money river: where
// November's income went, and what is safe to spend each remaining day.
import { CATEGORIES, MONTH_LABEL, TODAY } from './data.js';
import {
  state, money, moneyShort, categoryById, totalIncome, totalSpent,
  spentByCategory, totalPlanned, totalContributions, leftToBudget,
  checkingBalance, savingsBalance, groupTotals, upcomingBills, esc, prettyDate,
  paceFraction, safeToSpendPerDay, savingsRate, runningBalances, weeklySpend,
  categoryPace, billsDueByMonthEnd,
} from './state.js';
import { donutChart, flowRiver, paceBar, trendLines, weeklyBars, billCalendar } from './charts.js';

export const txFilter = { category: 'all', kind: 'all', query: '' };

function heroBand() {
  const income = totalIncome();
  const groups = groupTotals();
  const saved = totalContributions();
  const left = Math.max(income - groups.Needs - groups.Wants - saved, 0);
  const safe = safeToSpendPerDay();
  const river = flowRiver([
    { label: 'Needs', value: groups.Needs, color: '#14655a' },
    { label: 'Wants', value: groups.Wants, color: '#e0a100' },
    { label: 'Saving', value: saved, color: '#476b8f' },
    { label: 'Still free', value: left, color: '#c9d4c5' },
  ]);
  return `<section class="hero" aria-label="November money flow">
    <div class="hero-main">
      <p class="hero-kicker">Safe to spend, each day left in November</p>
      <p class="hero-figure">${money(safe.perDay)}</p>
      <p class="hero-note">${money(safe.free)} free after spending, saving and ${money(billsDueByMonthEnd())} of bills due by Nov 30, over ${safe.daysLeft} days. Saving runs at ${savingsRate().toFixed(1)}% of income.</p>
      <div class="hero-actions">
        <button type="button" class="btn btn-primary" data-action="add-tx">Add transaction</button>
        <a class="btn" href="#/budget">Review the plan</a>
      </div>
    </div>
    <div class="hero-river">
      <p class="river-title">Where November's ${moneyShort(income)} of income went</p>
      ${river}
      <div class="hero-accounts">
        <span><b>Checking</b> ${money(checkingBalance())}</span>
        <span><b>Savings</b> ${money(savingsBalance())}</span>
        <span><b>Cash</b> ${money(state.cash)}</span>
        <span><b>All money</b> ${money(checkingBalance() + savingsBalance() + state.cash)}</span>
      </div>
    </div>
  </section>`;
}

function kpiStrip() {
  const income = totalIncome();
  const spent = totalSpent();
  const purchases = state.transactions.filter((t) => t.kind === 'expense').length;
  return `<section class="kpis" aria-label="November summary">
    <article class="kpi"><span class="kpi-label">Income</span><strong>${money(income)}</strong><span class="kpi-note">3 payments in</span></article>
    <article class="kpi"><span class="kpi-label">Spent</span><strong>${money(spent)}</strong><span class="kpi-note">${purchases} purchases</span></article>
    <article class="kpi"><span class="kpi-label">Left to budget</span><strong>${money(leftToBudget())}</strong><span class="kpi-note">after plans &amp; saving</span></article>
    <article class="kpi"><span class="kpi-label">Saved</span><strong>${money(totalContributions())}</strong><span class="kpi-note">${savingsRate().toFixed(1)}% of income</span></article>
  </section>`;
}

function donutCard() {
  const spent = spentByCategory();
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id] || 0, color: c.color })).filter((s) => s.value > 0);
  const legend = slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${esc(s.label)} <b>${moneyShort(s.value)}</b></li>`).join('');
  return `<article class="card">
    <h2>Where the money went</h2>
    <div class="donut-wrap">${donutChart(slices, 'spent in Nov', moneyShort(totalSpent()))}
    <ul class="legend">${legend}</ul></div>
  </article>`;
}

function paceText(categoryId) {
  const pace = categoryPace(categoryId);
  if (pace.planned <= 0) return '';
  if (pace.used > pace.planned) return `<span class="over-text">${money(pace.used - pace.planned)} over plan</span>`;
  if (pace.ahead > 1) return `<span class="over-text">${money(pace.ahead)} ahead of pace</span>`;
  if (pace.ahead < -1) return `<span class="in-text">${money(-pace.ahead)} behind pace</span>`;
  return 'on pace';
}

function budgetPaceCard(limit) {
  const pace = paceFraction();
  const rows = CATEGORIES.slice(0, limit).map((c) => {
    const used = spentByCategory()[c.id] || 0;
    const planned = state.budgets[c.id] || 0;
    return `<div class="budget-row">
      <div class="budget-row-head"><span><span class="swatch" style="background:${c.color}"></span>${esc(c.name)}</span>
      <span>${money(used)} of ${money(planned)}</span></div>
      ${paceBar(used, planned, pace)}
      <div class="budget-row-foot">${paceText(c.id)} · tick marks the even-spending pace for Nov 26</div>
    </div>`;
  }).join('');
  return `<article class="card"><h2>Budget pace</h2>
    <p class="card-sub">Day 26 of 30: a category past its tick is spending faster than the month.</p>${rows}
    <p class="card-link"><a href="#/budget">Open the full budget plan</a></p></article>`;
}

function billsPanel() {
  const bills = upcomingBills(14);
  const total = bills.reduce((sum, b) => sum + b.amount, 0);
  const rows = bills.map((b) => `<li class="bill-row">
      <span><b>${esc(b.name)}</b><small>due ${prettyDate(b.due)} · ${b.daysLeft === 0 ? 'today' : 'in ' + b.daysLeft + 'd'}${b.autopay ? ' · autopay' : ''}</small></span>
      <span class="bill-amount">${money(b.amount)}</span>
      <button type="button" class="btn btn-small" data-action="toggle-bill" data-id="${b.id}">Mark paid</button>
    </li>`).join('');
  return `<article class="card"><h2>Bills due soon</h2>
    <p class="card-sub">${money(total)} due in the next 14 days</p>
    ${billCalendar(state.bills, TODAY)}
    <ul class="bill-list">${rows || '<li class="empty-note">Nothing due in the next 14 days.</li>'}</ul>
    <p class="card-link"><a href="#/bills">See all bills</a></p></article>`;
}

function recentPanel() {
  const recent = state.transactions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 6);
  const rows = recent.map((t) => `<li class="tx-row">
      <span><b>${esc(t.label)}</b><small>${prettyDate(t.date)} · ${t.kind === 'income' ? 'Income' : esc(categoryById(t.category).name)}</small></span>
      <span class="${t.kind === 'income' ? 'in-text' : ''}">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</span>
    </li>`).join('');
  return `<article class="card"><h2>Recent activity</h2><ul class="tx-list">${rows}</ul>
    <p class="card-link"><a href="#/transactions">All transactions</a></p></article>`;
}

function goalsPanel() {
  const rows = state.goals.map((g) => {
    const pct = Math.min((g.saved / g.target) * 100, 100);
    return `<div class="goal-mini">
      <div class="budget-row-head"><span>${esc(g.name)}</span><span>${money(g.saved)} of ${money(g.target)}</span></div>
      ${paceBar(g.saved, g.target, 1)}
      <div class="budget-row-foot">${pct.toFixed(0)}% there${g.monthContribution ? ' · +' + money(g.monthContribution) + ' this month' : ''}</div>
    </div>`;
  }).join('');
  return `<article class="card"><h2>Savings goals</h2>${rows}
    <p class="card-link"><a href="#/goals">Open goals and calculator</a></p></article>`;
}

function trendCard() {
  const rows = [...state.history, { month: 'Nov', income: totalIncome(), spent: totalSpent() }];
  const savedYear = rows.reduce((sum, r) => sum + (r.income - r.spent), 0);
  return `<article class="card"><h2>Income vs spending, January to November</h2>
    ${trendLines(rows)}
    <p class="chart-legend"><span class="swatch swatch-income"></span>Income <span class="swatch swatch-spent"></span>Spent
    · the shaded gap is ${moneyShort(savedYear)} kept across the year</p></article>`;
}

function budgetTable(editable) {
  const spent = spentByCategory();
  const pace = paceFraction();
  const rows = CATEGORIES.map((c) => {
    const used = spent[c.id] || 0;
    const planned = state.budgets[c.id] || 0;
    const left = planned - used;
    return `<tr>
      <td><span class="swatch" style="background:${c.color}"></span>${esc(c.name)}<small class="group-tag">${c.group}</small></td>
      <td class="num">${money(planned)}</td>
      <td class="num">${money(used)}</td>
      <td class="num ${left < 0 ? 'over-text' : ''}">${left < 0 ? money(-left) + ' over' : money(left) + ' left'}</td>
      <td>${paceText(c.id)}</td>
      <td class="bar-cell">${paceBar(used, planned, pace)}</td>
      ${editable ? `<td><button type="button" class="btn btn-small" data-action="edit-budget" data-id="${c.id}">Edit plan</button></td>` : ''}
    </tr>`;
  }).join('');
  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Remaining</th><th>Pace</th><th>Progress</th>${editable ? '<th></th>' : ''}</tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr><td>Total</td><td class="num">${money(totalPlanned())}</td><td class="num">${money(totalSpent())}</td><td class="num">${money(totalPlanned() - totalSpent())}</td><td></td><td></td>${editable ? '<td></td>' : ''}</tr></tfoot>
  </table></div>`;
}

function fiftyThirtyTwenty() {
  const income = totalIncome() || 1;
  const groups = groupTotals();
  const saved = totalContributions();
  const rows = [
    { label: 'Needs', value: groups.Needs, guide: 50, note: 'housing, food, bills, transport' },
    { label: 'Wants', value: groups.Wants, guide: 30, note: 'eating out, fun, subscriptions' },
    { label: 'Saving', value: saved, guide: 20, note: 'goal contributions this month' },
  ].map((r) => {
    const pct = (r.value / income) * 100;
    return `<div class="budget-row">
      <div class="budget-row-head"><span>${r.label} <small class="group-tag">guide ${r.guide}%</small></span><span>${money(r.value)} · ${pct.toFixed(1)}%</span></div>
      ${paceBar(r.value, (income * r.guide) / 100, 1)}
      <div class="budget-row-foot">${r.note}</div></div>`;
  }).join('');
  return `<article class="card"><h2>The 50/30/20 check</h2>
    <p class="card-sub">A rough guide: half of income on needs, a third on wants, a fifth saved.</p>${rows}</article>`;
}

export function overviewView() {
  return `<div class="page-head"><h1>${MONTH_LABEL} at the kitchen table</h1>
    <p>The Hartley household budget, up to date through Nov 26. Every figure below is computed from the same ledger.</p></div>
    ${heroBand()}${kpiStrip()}
    <div class="grid-2">${donutCard()}${budgetPaceCard(5)}</div>
    <div class="grid-3">${billsPanel()}${recentPanel()}${goalsPanel()}</div>`;
}

export function budgetView() {
  return `<div class="page-head"><h1>Budget plan</h1>
    <p>Planned ${money(totalPlanned())} against ${money(totalIncome())} of income. Edit any plan and every total follows. Pace compares spending with an even spread across the month.</p></div>
    <article class="card"><h2>November plan by category</h2>${budgetTable(true)}</article>
    <div class="grid-2">${fiftyThirtyTwenty()}${budgetPaceCard(10)}</div>`;
}

export function transactionsView() {
  const options = ['<option value="all">All categories</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}"${txFilter.category === c.id ? ' selected' : ''}>${esc(c.name)}</option>`)).join('');
  const balances = runningBalances();
  const shown = state.transactions
    .filter((t) => txFilter.category === 'all' || t.category === txFilter.category)
    .filter((t) => txFilter.kind === 'all' || t.kind === txFilter.kind)
    .filter((t) => t.label.toLowerCase().includes(txFilter.query.toLowerCase()))
    .slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const rows = shown.map((t) => `<tr>
      <td>${prettyDate(t.date)}</td>
      <td><b>${esc(t.label)}</b></td>
      <td>${t.kind === 'income' ? 'Income' : esc(categoryById(t.category).name)}</td>
      <td class="num ${t.kind === 'income' ? 'in-text' : ''}">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</td>
      <td class="num balance-cell">${money(balances[t.id] ?? 0)}</td>
      <td class="row-actions">
        <button type="button" class="btn btn-small" data-action="edit-tx" data-id="${t.id}">Edit</button>
        <button type="button" class="btn btn-small btn-danger" data-action="delete-tx" data-id="${t.id}">Delete</button>
      </td></tr>`).join('');
  const net = shown.reduce((sum, t) => sum + (t.kind === 'income' ? t.amount : -t.amount), 0);
  const quickCats = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  return `<div class="page-head"><h1>Transactions</h1>
    <p>${shown.length} shown · net ${money(net)} for this view · checking now ${money(checkingBalance())}.</p></div>
    <article class="card quick-add-card">
      <h2>Add a transaction</h2>
      <form id="quickAdd" class="quick-add">
        <label>What <input name="label" required maxlength="60" placeholder="e.g. Market basket"></label>
        <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
        <label>Category <select name="category">${quickCats}</select></label>
        <label>Date <input name="date" type="date" required value="${TODAY}"></label>
        <button type="submit" class="btn btn-primary">Add to ledger</button>
      </form>
      <p class="card-sub">It lands in the list below at once, and every total on the site follows.</p>
    </article>
    <article class="card">
      <div class="filters">
        <label>Category <select id="txCategory">${options}</select></label>
        <label>Type <select id="txKind">
          <option value="all"${txFilter.kind === 'all' ? ' selected' : ''}>Income and spending</option>
          <option value="expense"${txFilter.kind === 'expense' ? ' selected' : ''}>Spending only</option>
          <option value="income"${txFilter.kind === 'income' ? ' selected' : ''}>Income only</option></select></label>
        <label>Search <input id="txQuery" type="search" value="${esc(txFilter.query)}" placeholder="e.g. market"></label>
      </div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Checking after</th><th></th></tr></thead>
        <tbody>${rows || '<tr><td colspan="6" class="empty-note">No transactions match these filters.</td></tr>'}</tbody>
      </table></div>
    </article>`;
}

export function billsView() {
  const due = upcomingBills(60);
  const paid = state.bills.filter((b) => b.paid);
  const dueTotal = due.reduce((sum, b) => sum + b.amount, 0);
  const dueRows = due.map((b) => `<tr>
      <td><b>${esc(b.name)}</b></td><td>${prettyDate(b.due)}</td>
      <td>${b.daysLeft <= 0 ? 'due now' : 'in ' + b.daysLeft + ' days'}${b.autopay ? ' · autopay' : ''}</td>
      <td class="num">${money(b.amount)}</td>
      <td><button type="button" class="btn btn-small" data-action="toggle-bill" data-id="${b.id}">Mark paid</button></td></tr>`).join('');
  const paidRows = paid.map((b) => `<tr>
      <td><b>${esc(b.name)}</b></td><td>${prettyDate(b.due)}</td><td>paid</td>
      <td class="num">${money(b.amount)}</td>
      <td><button type="button" class="btn btn-small" data-action="toggle-bill" data-id="${b.id}">Undo</button></td></tr>`).join('');
  return `<div class="page-head"><h1>Bills</h1>
    <p>${money(dueTotal)} still to pay across ${due.length} bills. Marking a bill paid moves it below; it does not add a transaction.</p></div>
    <article class="card"><h2>The next fourteen days</h2>
      <p class="card-sub">Each square is a day from Nov 26; a filled square carries that day's bills.</p>
      ${billCalendar(state.bills, TODAY)}</article>
    <article class="card"><div class="card-head-row"><h2>Coming up</h2>
      <button type="button" class="btn btn-primary" data-action="add-bill">Add bill</button></div>
      <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Bill</th><th>Due</th><th>When</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${dueRows || '<tr><td colspan="5" class="empty-note">All caught up.</td></tr>'}</tbody></table></div></article>
    <article class="card"><h2>Paid</h2><div class="table-wrap"><table class="data-table">
      <thead><tr><th>Bill</th><th>Due</th><th>Status</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${paidRows || '<tr><td colspan="5" class="empty-note">Nothing marked paid yet.</td></tr>'}</tbody></table></div></article>`;
}

export function goalsView(calc) {
  const cards = state.goals.map((g) => {
    const pct = Math.min((g.saved / g.target) * 100, 100);
    const remaining = Math.max(g.target - g.saved, 0);
    const months = g.monthContribution > 0 ? Math.ceil(remaining / g.monthContribution) : null;
    const finish = months ? new Date(2026, 10 + months, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : null;
    const milestones = [25, 50, 75, 100].map((m) => `<span class="milestone${pct >= m ? ' milestone-hit' : ''}">${m}%</span>`).join('');
    return `<article class="card goal-card">
      <h2>${esc(g.name)}</h2>
      <p class="card-sub">${esc(g.note)}</p>
      <div class="goal-figures"><strong>${money(g.saved)}</strong><span>of ${money(g.target)} · ${pct.toFixed(0)}%</span></div>
      ${paceBar(g.saved, g.target, 1)}
      <div class="milestones">${milestones}</div>
      <p class="goal-meta">${remaining > 0 ? money(remaining) + ' to go' : 'Target reached'}${months ? ' · about ' + months + ' months at ' + money(g.monthContribution) + '/month, done by ' + finish : ''}</p>
      <button type="button" class="btn" data-action="contribute" data-id="${g.id}">Add money</button>
    </article>`;
  }).join('');
  const monthsNeeded = calc.monthly > 0 ? Math.ceil(Math.max(calc.target - calc.saved, 0) / calc.monthly) : 0;
  const finish = new Date(2026, 10 + monthsNeeded, 1);
  return `<div class="page-head"><h1>Savings goals</h1>
    <p>${money(savingsBalance())} saved so far across ${state.goals.length} goals.</p></div>
    <div class="grid-2">${cards}</div>
    <article class="card"><h2>Goal calculator</h2>
      <p class="card-sub">Try a target and a monthly amount; the finish date updates as you type.</p>
      <div class="calc-grid">
        <label>Target ($) <input id="calcTarget" type="number" min="0" step="50" value="${calc.target}"></label>
        <label>Already saved ($) <input id="calcSaved" type="number" min="0" step="50" value="${calc.saved}"></label>
        <label>Per month ($) <input id="calcMonthly" type="number" min="0" step="10" value="${calc.monthly}"></label>
        <div class="calc-result"><span>Finish</span><strong>${calc.monthly > 0 ? finish.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}</strong>
        <small>${calc.monthly > 0 ? monthsNeeded + ' monthly payments of ' + money(calc.monthly) : 'Enter a monthly amount'}</small></div>
      </div></article>`;
}

export function reportsView() {
  const spent = spentByCategory();
  const rows = CATEGORIES.map((c) => {
    const now = spent[c.id] || 0;
    const before = state.octoberByCategory[c.id] || 0;
    const change = before > 0 ? ((now - before) / before) * 100 : 0;
    const share = totalSpent() > 0 ? (now / totalSpent()) * 100 : 0;
    return `<tr><td><span class="swatch" style="background:${c.color}"></span>${esc(c.name)}</td>
      <td class="num">${money(now)}</td><td class="num">${share.toFixed(1)}%</td>
      <td class="num">${money(before)}</td>
      <td class="num ${change > 0 ? 'over-text' : 'in-text'}">${change >= 0 ? '+' : ''}${change.toFixed(1)}%</td></tr>`;
  }).join('');
  const merchants = {};
  for (const t of state.transactions) {
    if (t.kind !== 'expense') continue;
    const key = t.label.split(' — ')[0];
    merchants[key] = (merchants[key] || 0) + t.amount;
  }
  const top = Object.entries(merchants).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, sum]) => `<li class="tx-row"><span><b>${esc(name)}</b></span><span>${money(sum)}</span></li>`).join('');
  return `<div class="page-head"><h1>Reports</h1>
    <p>November against October, the year's trend, and the month's weekly rhythm.</p></div>
    <div class="grid-2">${trendCard()}${donutCard()}</div>
    <article class="card"><h2>Spending by week of November</h2>
      ${weeklyBars(weeklySpend())}
      <p class="chart-legend">Rent lands in week one, which is why it towers over the rest.</p></article>
    <article class="card"><h2>Category change vs October</h2>
      <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Category</th><th class="num">November</th><th class="num">Share</th><th class="num">October</th><th class="num">Change</th></tr></thead>
      <tbody>${rows}</tbody></table></div></article>
    <article class="card"><h2>Biggest spending labels</h2><ul class="tx-list">${top}</ul></article>`;
}

export function helpView() {
  return `<div class="page-head"><h1>Help</h1><p>How Hearth Ledger works, in plain words.</p></div>
  <div class="grid-2">
    <article class="card"><h2>Getting around</h2>
      <ul class="help-list">
        <li><b>Overview</b> opens with the money river and the amount safe to spend each remaining day.</li>
        <li><b>Budget</b> holds the plan per category, with a pace tick for day 26 of 30. Edit a plan and every bar follows.</li>
        <li><b>Transactions</b> is the ledger, with a quick-add form and the checking balance after each entry.</li>
        <li><b>Bills</b> tracks due dates on a fourteen-day strip. Marking a bill paid only changes its status here.</li>
        <li><b>Goals</b> tracks savings targets, milestones, and a finish-date calculator.</li>
        <li><b>Reports</b> compares this month with October, the year's trend, and weekly spending.</li>
      </ul></article>
    <article class="card"><h2>About the numbers</h2>
      <ul class="help-list">
        <li>The Hartley household figures are sample data, not official statistics.</li>
        <li>Amounts are in US dollars. “Safe to spend” is what remains after spending, saving, and bills due by Nov 30, divided by the days left.</li>
        <li>Checking = opening balance + income − spending − goal contributions, so edits always agree.</li>
        <li>Everything runs from this site's own files; nothing is fetched from the network.</li>
      </ul>
      <button type="button" class="btn" data-action="reset-data">Reset to the sample data</button>
    </article>
  </div>`;
}
