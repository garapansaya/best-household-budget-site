// HearthLedger boot: state, hash router and the one delegated event
// handler that makes every control on the site do what it says.
// State lives in memory and is also kept in localStorage (guarded, so the
// site works where storage is blocked); "Reset demo data" restores the
// sample household from data.js.
import { HOUSEHOLD, CATEGORIES, INCOME_SOURCES, TRANSACTIONS, GOALS, BILLS, MONTHLY_HISTORY, TIPS } from './data.js';
import { renderDashboard } from './views-dashboard.js';
import { renderIncome, renderExpenses } from './views-ledger.js';
import { renderGoals, renderBills } from './views-goals.js';
import { renderReports } from './views-reports.js';

const STORAGE_KEY = 'hearthledger-v1';

function freshState() {
  return {
    household: { ...HOUSEHOLD },
    categories: CATEGORIES.map((c) => ({ ...c })),
    incomeSources: INCOME_SOURCES.map((s) => ({ ...s })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
    history: MONTHLY_HISTORY.map((m) => ({ ...m })),
    tips: TIPS.map((t) => ({ ...t })),
    editingId: null,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    const state = freshState();
    for (const key of ['transactions', 'goals', 'bills', 'categories']) {
      if (Array.isArray(saved[key]) && saved[key].length) state[key] = saved[key];
    }
    return state;
  } catch {
    return freshState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      transactions: state.transactions,
      goals: state.goals,
      bills: state.bills,
      categories: state.categories,
    }));
  } catch {
    // Storage blocked (private mode, hosted sandbox): the site keeps
    // working in memory for this visit.
  }
}

const state = loadState();
const appEl = document.getElementById('app');
const navLinks = [...document.querySelectorAll('[data-route]')];

const TITLES = {
  '': 'HearthLedger — Household Budget',
  income: 'Income — HearthLedger',
  expenses: 'Expenses — HearthLedger',
  goals: 'Savings Goals — HearthLedger',
  bills: 'Bills & Calendar — HearthLedger',
  reports: 'Reports — HearthLedger',
};

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [page, param] = hash.split('/');
  return { page: page || '', param: param || null };
}

function render() {
  const { page, param } = route();
  let html;
  if (page === 'income') html = renderIncome(state);
  else if (page === 'expenses') html = renderExpenses(state, param);
  else if (page === 'goals') html = renderGoals(state);
  else if (page === 'bills') html = renderBills(state);
  else if (page === 'reports') html = renderReports(state);
  else html = renderDashboard(state);
  appEl.innerHTML = html;
  document.title = TITLES[page] || TITLES[''];
  for (const link of navLinks) {
    const target = link.getAttribute('data-route');
    link.classList.toggle('active', target === page || (target === '' && page === ''));
    if (link.classList.contains('active')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}

function nextId(prefix) {
  let n = state.transactions.length + 1;
  let id = `${prefix}${n}`;
  while (state.transactions.some((t) => t.id === id)) { n++; id = `${prefix}${n}`; }
  return id;
}

function handleTransactionForm(form) {
  const data = new FormData(form);
  const day = Math.max(1, Math.min(30, Number(data.get('day')) || 1));
  const payee = String(data.get('payee') || '').trim();
  const category = String(data.get('category') || 'groceries');
  const amount = Math.round(Number(data.get('amount')) * 100) / 100;
  const note = String(data.get('note') || '').trim();
  if (!payee || !(amount > 0)) return;
  if (state.editingId) {
    const t = state.transactions.find((x) => x.id === state.editingId);
    if (t) Object.assign(t, { day, payee, category, amount, note });
    state.editingId = null;
  } else {
    state.transactions.push({ id: nextId('t'), day, payee, category, note, amount });
    if (category === 'income') {
      state.incomeSources.push({ id: `inc-${Date.now()}`, label: payee, amount, day, note: note || 'Added income' });
    }
  }
  saveState(state);
  render();
}

function handleGoalFunds(form) {
  const goal = state.goals.find((g) => g.id === form.dataset.goal);
  if (!goal) return;
  const amount = Math.round(Number(new FormData(form).get('amount')) * 100) / 100;
  if (amount > 0) {
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    saveState(state);
    render();
  }
}

function handleNewGoal(form) {
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const target = Math.round(Number(data.get('target')) * 100) / 100;
  const saved = Math.max(0, Math.round(Number(data.get('saved') || 0) * 100) / 100);
  const note = String(data.get('note') || '').trim();
  if (!name || !(target > 0)) return;
  state.goals.push({ id: `g${Date.now()}`, name, target, saved, note });
  saveState(state);
  render();
}

document.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === 'delete-transaction') {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    if (state.editingId === id) state.editingId = null;
    saveState(state);
    render();
  } else if (action === 'edit-transaction') {
    state.editingId = id;
    if (route().page !== 'expenses') location.hash = '#/expenses';
    else render();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    state.editingId = null;
    render();
  } else if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) {
      bill.paid = !bill.paid;
      saveState(state);
      render();
    }
  } else if (action === 'reset-data') {
    const fresh = freshState();
    Object.assign(state, fresh);
    state.editingId = null;
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    render();
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'tx-form') handleTransactionForm(form);
  else if (form.id === 'goal-form') handleNewGoal(form);
  else if (form.classList.contains('add-funds')) handleGoalFunds(form);
});

window.addEventListener('hashchange', () => {
  state.editingId = null;
  render();
});

render();
