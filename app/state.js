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
