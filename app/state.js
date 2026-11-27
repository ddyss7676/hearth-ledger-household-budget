// Shared state and money maths. Views read from here; edits go through here,
// so every screen always agrees on the same totals.
import { CATEGORIES, TODAY, seedState } from './data.js';

export const state = seedState();

export function resetState() {
  const fresh = seedState();
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
}

export function money(value) {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value).toFixed(2);
  const [whole, cents] = abs.split('.');
  return sign + '$' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + cents;
}

export function moneyShort(value) {
  if (Math.abs(value) >= 1000) return '$' + (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return '$' + Math.round(value);
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Income', group: 'Income', color: '#3e7d4e' };
}

export function monthTransactions() {
  return state.transactions.filter((t) => t.date.startsWith('2026-11'));
}

export function totalIncome() {
  return monthTransactions().filter((t) => t.kind === 'income').reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent() {
  return monthTransactions().filter((t) => t.kind === 'expense').reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of monthTransactions()) {
    if (t.kind === 'expense') out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function totalPlanned() {
  return CATEGORIES.reduce((sum, c) => sum + (state.budgets[c.id] || 0), 0);
}

export function totalContributions() {
  return state.goals.reduce((sum, g) => sum + g.monthContribution, 0);
}

export function leftToBudget() {
  return totalIncome() - totalPlanned() - totalContributions();
}

export function checkingBalance() {
  return state.openingChecking + totalIncome() - totalSpent() - totalContributions();
}

export function savingsBalance() {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function groupTotals() {
  const spent = spentByCategory();
  const groups = { Needs: 0, Wants: 0 };
  for (const c of CATEGORIES) groups[c.group] += spent[c.id] || 0;
  return groups;
}

export function upcomingBills(days) {
  const today = new Date(TODAY + 'T00:00:00');
  return state.bills
    .filter((b) => !b.paid)
    .map((b) => ({ ...b, daysLeft: Math.round((new Date(b.due + 'T00:00:00') - today) / 86400000) }))
    .filter((b) => b.daysLeft <= days)
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function nextId(prefix) {
  return prefix + Math.random().toString(36).slice(2, 9);
}

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function prettyDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const MONTH_DAYS = 30;
export const DAY_OF_MONTH = 26;

export function paceFraction() {
  return DAY_OF_MONTH / MONTH_DAYS;
}

export function billsDueByMonthEnd() {
  return state.bills
    .filter((b) => !b.paid && b.due <= '2026-11-30')
    .reduce((sum, b) => sum + b.amount, 0);
}

export function safeToSpendPerDay() {
  const daysLeft = MONTH_DAYS - DAY_OF_MONTH + 1;
  const free = totalIncome() - totalSpent() - totalContributions() - billsDueByMonthEnd();
  return { perDay: Math.max(free, 0) / daysLeft, free, daysLeft };
}

export function savingsRate() {
  const income = totalIncome();
  return income > 0 ? (totalContributions() / income) * 100 : 0;
}

export function runningBalances() {
  const ordered = monthTransactions().slice().sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  // Goal contributions leave checking at the start of the month, so the
  // running balance ends exactly at checkingBalance().
  let balance = state.openingChecking - totalContributions();
  const out = {};
  for (const t of ordered) {
    balance += t.kind === 'income' ? t.amount : -t.amount;
    out[t.id] = balance;
  }
  return out;
}

export function weeklySpend() {
  const weeks = [
    { label: 'Nov 1–7', spent: 0 },
    { label: 'Nov 8–14', spent: 0 },
    { label: 'Nov 15–21', spent: 0 },
    { label: 'Nov 22–26', spent: 0 },
  ];
  for (const t of monthTransactions()) {
    if (t.kind !== 'expense') continue;
    const day = Number(t.date.slice(8, 10));
    const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
    weeks[idx].spent += t.amount;
  }
  return weeks;
}

export function categoryPace(categoryId) {
  const planned = state.budgets[categoryId] || 0;
  const used = spentByCategory()[categoryId] || 0;
  const expected = planned * paceFraction();
  return { used, planned, expected, ahead: used - expected };
}
