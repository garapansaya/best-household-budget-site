// Income and Expenses views: the ledger. Every row can be edited or
// deleted, and the add form writes a real transaction that updates every
// total, chart and budget bar on the site at once.
import { money, totalIncome, totalSpent, spentByCategory, budgetTotal } from './money.js';
import { progressBar } from './charts.js';
import { esc } from './html.js';

function categoryLabel(state, id) {
  if (id === 'income') return 'Income';
  const c = state.categories.find((x) => x.id === id);
  return c ? c.label : id;
}

function transactionRows(state, list) {
  return list.map((t) => {
    const isIncome = t.category === 'income';
    return `<tr>
      <td>Nov ${t.day}</td>
      <td>${esc(t.payee)}<br><span class="muted small">${esc(t.note)}</span></td>
      <td>${categoryLabel(state, t.category)}</td>
      <td class="num ${isIncome ? 'in' : 'out'}">${isIncome ? '+' : '&minus;'}${money(t.amount)}</td>
      <td class="row-actions">
        <button type="button" class="link-btn" data-action="edit-transaction" data-id="${t.id}">Edit</button>
        <button type="button" class="link-btn danger" data-action="delete-transaction" data-id="${t.id}">Delete</button>
      </td>
    </tr>`;
  }).join('');
}

export function renderIncome(state) {
  const income = totalIncome(state);
  const rows = state.transactions
    .filter((t) => t.category === 'income')
    .sort((a, b) => a.day - b.day);
  return `
  <section class="page-head">
    <p class="eyebrow">November 2026</p>
    <h1>Income</h1>
    <p class="lede">Three sources bring in ${money(income)} this month. Salaries land on the 1st; the market stall pays mid-month.</p>
  </section>
  <section class="cards">
    <article class="card"><p class="card-label">Total income</p><p class="card-number">${money(income)}</p><p class="muted">Up from $6,550 in June</p></article>
    <article class="card"><p class="card-label">Planned spending</p><p class="card-number">${money(budgetTotal(state))}</p><p class="muted">Leaves ${money(income - budgetTotal(state))} planned saving</p></article>
    <article class="card"><p class="card-label">Actually saved</p><p class="card-number">${money(income - totalSpent(state))}</p><p class="muted">${((income - totalSpent(state)) / income * 100).toFixed(1)}% of income</p></article>
  </section>
  <section class="panel">
    <h2>Income sources</h2>
    <table class="ledger">
      <thead><tr><th>Day</th><th>Source</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
        ${state.incomeSources.map((s) => `<tr><td>Nov ${s.day}</td><td><strong>${s.label}</strong></td><td class="muted">${s.note}</td><td class="num in">${money(s.amount)}</td><td></td></tr>`).join('')}
      </tbody>
    </table>
    <p class="muted">The market stall is the only variable income. In a slow month it brings about $200; in a good one, $350.</p>
  </section>
  <section class="panel">
    <h2>Income received</h2>
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${transactionRows(state, rows)}</tbody>
    </table>
    <p class="muted">Edit or delete a payment below, or add a new one from the Expenses page — the form there takes income too.</p>
  </section>`;
}

export function renderExpenses(state, filter) {
  const spent = totalSpent(state);
  const byCat = spentByCategory(state);
  const planned = budgetTotal(state);
  const active = filter || 'all';
  const list = [...state.transactions]
    .filter((t) => t.category !== 'income')
    .filter((t) => active === 'all' || t.category === active)
    .sort((a, b) => b.day - a.day || b.id.localeCompare(a.id));
  const editing = state.editingId ? state.transactions.find((t) => t.id === state.editingId) : null;

  return `
  <section class="page-head">
    <p class="eyebrow">November 2026</p>
    <h1>Expenses</h1>
    <p class="lede">${money(spent)} spent against a ${money(planned)} plan — ${money(planned - spent)} still in the plan, and every category under budget.</p>
  </section>

  <section class="panel">
    <h2>Budgets by category</h2>
    <ul class="budget-list">
      ${state.categories.map((c) => {
        const s = byCat[c.id] || 0;
        const over = s > c.budget;
        return `<li>
          <div class="budget-head"><span><span class="swatch" style="background:${c.color}"></span><strong>${c.label}</strong></span>
          <span>${money(s)} of ${money(c.budget)} &middot; ${over ? 'over by ' + money(s - c.budget) : money(c.budget - s) + ' left'}</span></div>
          ${progressBar((s / c.budget) * 100, over ? '#c25e4b' : c.color)}
        </li>`;
      }).join('')}
    </ul>
  </section>

  <section class="panel">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form id="tx-form" class="form-grid">
      <label>Date in November <input type="number" name="day" min="1" max="30" value="${editing ? editing.day : 28}" required></label>
      <label>What / payee <input type="text" name="payee" maxlength="60" value="${editing ? esc(editing.payee) : ''}" placeholder="e.g. FreshMart" required></label>
      <label>Category
        <select name="category">
          <option value="income" ${editing && editing.category === 'income' ? 'selected' : ''}>Income</option>
          ${state.categories.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" value="${editing ? editing.amount : ''}" placeholder="0.00" required></label>
      <label class="wide">Note <input type="text" name="note" maxlength="80" value="${editing ? esc(editing.note) : ''}" placeholder="e.g. Weekly shop"></label>
      <div class="form-actions wide">
        <button class="btn" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
        ${editing ? '<button class="btn btn-ghost" type="button" data-action="cancel-edit">Cancel</button>' : ''}
      </div>
    </form>
    <p class="muted small">Adding, editing or deleting here updates the dashboard, the budgets above and the report at once.</p>
  </section>

  <section class="panel">
    <h2>All spending</h2>
    <p class="filters" role="group" aria-label="Filter by category">
      <a class="${active === 'all' ? 'chip active' : 'chip'}" href="#/expenses">All (${state.transactions.filter((t) => t.category !== 'income').length})</a>
      ${state.categories.map((c) => `<a class="${active === c.id ? 'chip active' : 'chip'}" href="#/expenses/${c.id}">${c.label}</a>`).join('')}
    </p>
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${list.length ? transactionRows(state, list) : '<tr><td colspan="5" class="muted">Nothing here yet — add a transaction above.</td></tr>'}</tbody>
    </table>
    <p class="muted">Showing ${list.length} transaction${list.length === 1 ? '' : 's'}${active === 'all' ? '' : ' in ' + categoryLabel(state, active)}.</p>
  </section>`;
}
