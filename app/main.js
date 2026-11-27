// Router and controls. Hash routes swap the #view region; one delegated
// click handler and one modal form drive every edit on the site.
import { CATEGORIES, TODAY } from './data.js';
import { state, resetState, nextId, esc, categoryById } from './state.js';
import {
  txFilter, overviewView, budgetView, transactionsView,
  billsView, goalsView, reportsView, helpView,
} from './views.js';

const view = document.getElementById('view');
const backdrop = document.getElementById('modalBackdrop');
const modalForm = document.getElementById('modalForm');
const modalTitle = document.getElementById('modalTitle');
const toast = document.getElementById('toast');

const calc = { target: 9000, saved: 5640, monthly: 500 };
let modalSubmit = null;

function currentRoute() {
  const hash = location.hash.replace('#/', '') || 'overview';
  return ['overview', 'budget', 'transactions', 'bills', 'goals', 'reports', 'help'].includes(hash) ? hash : 'overview';
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  if (route === 'overview') view.innerHTML = overviewView();
  else if (route === 'budget') view.innerHTML = budgetView();
  else if (route === 'transactions') view.innerHTML = transactionsView();
  else if (route === 'bills') view.innerHTML = billsView();
  else if (route === 'goals') view.innerHTML = goalsView(calc);
  else if (route === 'reports') view.innerHTML = reportsView();
  else view.innerHTML = helpView();
  wireViewControls(route);
}

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function openModal(title, fieldsHtml, onSubmit) {
  modalTitle.textContent = title;
  modalForm.innerHTML = fieldsHtml + `
    <div class="modal-actions">
      <button type="button" class="btn" id="modalCancel">Cancel</button>
      <button type="submit" class="btn btn-primary">Save</button>
    </div>`;
  modalSubmit = onSubmit;
  backdrop.hidden = false;
  document.getElementById('modalCancel').addEventListener('click', closeModal);
  const first = modalForm.querySelector('input, select');
  if (first) first.focus();
}

function closeModal() {
  backdrop.hidden = true;
  modalSubmit = null;
}

function field(label, inner) {
  return `<label class="form-field">${label}${inner}</label>`;
}

function categoryOptions(selected) {
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
}

function transactionForm(tx) {
  const isNew = !tx;
  const data = tx || { date: TODAY, kind: 'expense', category: 'groceries', label: '', amount: '' };
  openModal(isNew ? 'Add transaction' : 'Edit transaction', `
    ${field('What', `<input name="label" required maxlength="60" value="${esc(data.label)}" placeholder="e.g. Market basket">`)}
    ${field('Amount ($)', `<input name="amount" type="number" min="0.01" step="0.01" required value="${data.amount}">`)}
    ${field('Date', `<input name="date" type="date" required value="${data.date}">`)}
    ${field('Type', `<select name="kind">
      <option value="expense"${data.kind === 'expense' ? ' selected' : ''}>Spending</option>
      <option value="income"${data.kind === 'income' ? ' selected' : ''}>Income</option></select>`)}
    ${field('Category', `<select name="category">${categoryOptions(data.category)}</select>`)}`,
  (form) => {
    const values = {
      label: form.label.value.trim(),
      amount: Math.round(parseFloat(form.amount.value) * 100) / 100,
      date: form.date.value,
      kind: form.kind.value,
      category: form.kind.value === 'income' ? 'income' : form.category.value,
    };
    if (!values.label || !(values.amount > 0) || !values.date) return;
    if (isNew) state.transactions.push({ id: nextId('t'), ...values });
    else Object.assign(tx, values);
    showToast(isNew ? 'Transaction added' : 'Transaction updated');
  });
}

function budgetForm(categoryId) {
  const category = categoryById(categoryId);
  openModal('Edit plan — ' + category.name, `
    ${field('Planned for November ($)', `<input name="planned" type="number" min="0" step="1" required value="${state.budgets[categoryId] || 0}">`)}`,
  (form) => {
    const planned = Math.round(parseFloat(form.planned.value) * 100) / 100;
    if (!(planned >= 0)) return;
    state.budgets[categoryId] = planned;
    showToast(category.name + ' plan updated');
  });
}

function billForm() {
  openModal('Add bill', `
    ${field('Bill name', '<input name="name" required maxlength="40" placeholder="e.g. Gym membership">')}
    ${field('Amount ($)', '<input name="amount" type="number" min="0.01" step="0.01" required>')}
    ${field('Due date', `<input name="due" type="date" required value="${TODAY}">`)}
    ${field('Autopay', '<select name="autopay"><option value="no">No</option><option value="yes">Yes</option></select>')}`,
  (form) => {
    const amount = Math.round(parseFloat(form.amount.value) * 100) / 100;
    if (!form.name.value.trim() || !(amount > 0) || !form.due.value) return;
    state.bills.push({ id: nextId('b'), name: form.name.value.trim(), amount, due: form.due.value, paid: false, autopay: form.autopay.value === 'yes' });
    showToast('Bill added');
  });
}

function contributeForm(goal) {
  openModal('Add money — ' + goal.name, `
    ${field('Amount ($)', '<input name="amount" type="number" min="0.01" step="0.01" required>')}`,
  (form) => {
    const amount = Math.round(parseFloat(form.amount.value) * 100) / 100;
    if (!(amount > 0)) return;
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    goal.monthContribution = Math.round((goal.monthContribution + amount) * 100) / 100;
    showToast('Added to ' + goal.name);
  });
}

function wireViewControls(route) {
  if (route === 'transactions') {
    document.getElementById('quickAdd').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      const amount = Math.round(parseFloat(form.amount.value) * 100) / 100;
      if (!form.label.value.trim() || !(amount > 0) || !form.date.value) return;
      state.transactions.push({
        id: nextId('t'), date: form.date.value, kind: 'expense',
        category: form.category.value, label: form.label.value.trim(), amount,
      });
      showToast('Transaction added');
      render();
    });
    document.getElementById('txCategory').addEventListener('change', (e) => { txFilter.category = e.target.value; render(); });
    document.getElementById('txKind').addEventListener('change', (e) => { txFilter.kind = e.target.value; render(); });
    document.getElementById('txQuery').addEventListener('input', (e) => {
      txFilter.query = e.target.value;
      render();
      const input = document.getElementById('txQuery');
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  }
  if (route === 'goals') {
    const bind = (id, key) => document.getElementById(id).addEventListener('input', (e) => {
      calc[key] = Math.max(parseFloat(e.target.value) || 0, 0);
      render();
      const input = document.getElementById(id);
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
    bind('calcTarget', 'target');
    bind('calcSaved', 'saved');
    bind('calcMonthly', 'monthly');
  }
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'add-tx') transactionForm(null);
  else if (action === 'edit-tx') transactionForm(state.transactions.find((t) => t.id === id));
  else if (action === 'delete-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    showToast('Transaction deleted');
    render();
  } else if (action === 'edit-budget') budgetForm(id);
  else if (action === 'add-bill') billForm();
  else if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) { bill.paid = !bill.paid; showToast(bill.paid ? bill.name + ' marked paid' : bill.name + ' back to unpaid'); }
    render();
  } else if (action === 'contribute') contributeForm(state.goals.find((g) => g.id === id));
  else if (action === 'reset-data') {
    resetState();
    showToast('Sample data restored');
    render();
  }
});

modalForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (modalSubmit) modalSubmit(modalForm);
  closeModal();
  render();
});

document.getElementById('modalClose').addEventListener('click', closeModal);
backdrop.addEventListener('click', (event) => { if (event.target === backdrop) closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
window.addEventListener('hashchange', render);

render();
