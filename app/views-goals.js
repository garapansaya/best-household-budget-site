// Savings goals and the bills calendar. Goals take real contributions;
// bills flip between paid and unpaid, and the calendar shows the month.
import { money, pct, billsDueTotal, goalsSavedTotal } from './money.js';
import { progressBar } from './charts.js';
import { esc } from './html.js';

export function renderGoals(state) {
  const total = goalsSavedTotal(state);
  return `
  <section class="page-head">
    <p class="eyebrow">November 2026</p>
    <h1>Savings goals</h1>
    <p class="lede">${money(total)} saved across ${state.goals.length} goals. This month's ${money(2757.5)} surplus is already split between them — add more below.</p>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      return `<article class="panel goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="muted">${esc(g.note)}</p>
        <p class="goal-figure"><strong>${money(g.saved)}</strong> of ${money(g.target)}</p>
        ${progressBar(p, '#2f6b4f')}
        <p class="goal-meta">${p}% there &middot; ${money(g.target - g.saved)} to go</p>
        <form class="add-funds" data-goal="${g.id}">
          <label>Add funds ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
          <button class="btn btn-small" type="submit">Add to goal</button>
        </form>
      </article>`;
    }).join('')}
  </section>
  <section class="panel">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid">
      <label>Goal name <input type="text" name="name" maxlength="60" placeholder="e.g. New sofa" required></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
      <label class="wide">Why it matters <input type="text" name="note" maxlength="100" placeholder="e.g. The old one sags"></label>
      <div class="form-actions wide"><button class="btn" type="submit">Create goal</button></div>
    </form>
  </section>
  <section class="panel">
    <h2>How the goals are funded</h2>
    <p>Every month the household pays itself first: $1,200 goes to the emergency fund on the 2nd, $400 to the holiday, $200 to the education fund. Whatever is left after spending — ${money(2757.5)} in November — is split the same way, so the goals grow even in a tight month.</p>
    <p><a href="#/reports">See the six-month savings record &rarr;</a></p>
  </section>`;
}

export function renderBills(state) {
  const due = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const dueTotal = billsDueTotal(state);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  // November 2026 starts on a Sunday, so with Monday-first weeks the
  // first row holds six blank cells (26–31 Oct) before 1 November.
  const cells = [];
  for (let i = 0; i < 6; i++) cells.push(null);
  for (let d = 1; d <= 30; d++) cells.push({ day: d, bills: state.bills.filter((b) => b.dueDay === d) });
  while (cells.length % 7 !== 0) cells.push(null);
  return `
  <section class="page-head">
    <p class="eyebrow">November 2026</p>
    <h1>Bills &amp; calendar</h1>
    <p class="lede">${money(paidTotal)} paid, ${money(dueTotal)} still to pay across ${due.length} bills. Tap a bill to mark it paid — the dashboard updates with it.</p>
  </section>
  <section class="cards">
    <article class="card"><p class="card-label">Paid this month</p><p class="card-number">${money(paidTotal)}</p><p class="muted">${paid.length} of ${state.bills.length} bills</p></article>
    <article class="card"><p class="card-label">Still to pay</p><p class="card-number">${money(dueTotal)}</p><p class="muted">Next: ${due.length ? due[0].name + ', ' + money(due[0].amount) + ' on ' + due[0].dueDay + ' Nov' : 'nothing left'}</p></article>
    <article class="card"><p class="card-label">Biggest bill</p><p class="card-number">${money(1850)}</p><p class="muted">Rent, due 1 November, paid</p></article>
  </section>
  <section class="panel">
    <h2>November calendar</h2>
    <div class="calendar" role="grid" aria-label="November 2026 bills calendar">
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<div class="cal-head">${d}</div>`).join('')}
      ${cells.map((cell) => {
        if (!cell) return '<div class="cal-day cal-blank"></div>';
        return `<div class="cal-day${cell.bills.length ? ' has-bill' : ''}">
          <span class="cal-num">${cell.day}</span>
          ${cell.bills.map((b) => `<span class="cal-bill${b.paid ? ' paid' : ''}">${b.name} · ${money(b.amount)}</span>`).join('')}
        </div>`;
      }).join('')}
    </div>
    <p class="muted small">November 2026 starts on a Sunday, so the first week shows 1 November in its Sunday cell. Bills sit on their due day; green means paid.</p>
  </section>
  <section class="panel">
    <h2>All bills</h2>
    <table class="ledger">
      <thead><tr><th>Due</th><th>Bill</th><th>Payee</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>
        ${[...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => `<tr>
          <td>${b.dueDay} Nov</td><td><strong>${b.name}</strong></td><td>${b.payee}</td>
          <td class="num">${money(b.amount)}</td>
          <td>${b.paid ? '<span class="tag paid">Paid</span>' : '<span class="tag due">Due</span>'}</td>
          <td><button type="button" class="link-btn" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </section>`;
}
