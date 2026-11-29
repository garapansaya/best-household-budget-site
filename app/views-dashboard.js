// Dashboard view: the month at a glance — summary cards, the spending
// donut, the six-month comparison, upcoming bills, goals and recent moves.
import { money, money0, pct, totalIncome, totalSpent, savingsTotal, savingsRate, spentByCategory, budgetTotal, billsDue, goalsSavedTotal } from './money.js';
import { donutChart, monthBars, progressBar } from './charts.js';
import { esc } from './html.js';

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const saved = savingsTotal(state);
  const rate = savingsRate(state);
  const byCat = spentByCategory(state);
  const planned = budgetTotal(state);
  const due = billsDue(state);
  const slices = state.categories
    .map((c) => ({ label: c.label, value: byCat[c.id] || 0, color: c.color, text: money(byCat[c.id] || 0) }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = [...state.transactions].sort((a, b) => b.day - a.day || b.id.localeCompare(a.id)).slice(0, 6);
  const topGoals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);

  return `
  <section class="hero">
    <div>
      <p class="eyebrow">November 2026 &middot; ${state.household.name}</p>
      <h1>Your money, in one calm place.</h1>
      <p class="lede">Income ${money(income)}, spending ${money(spent)}, and ${money(saved)} set aside so far this month &mdash; a ${rate.toFixed(1)}% savings rate, the best of the year.</p>
      <p class="hero-links"><a class="btn" href="#/expenses">Add an expense</a> <a class="btn btn-ghost" href="#/reports">See the full report</a></p>
    </div>
    <div class="hero-card">
      <p class="card-label">Left to spend this month</p>
      <p class="big-number">${money(planned - spent)}</p>
      <p class="muted">of a ${money(planned)} plan &middot; ${money(spent)} spent so far</p>
      ${progressBar((spent / planned) * 100, '#2f6b4f')}
      <p class="muted small">${pct(spent, planned)}% of the plan used, with 2 days left in November.</p>
    </div>
  </section>

  <section class="cards" aria-label="Month summary">
    <article class="card"><p class="card-label">Income</p><p class="card-number">${money(income)}</p><p class="muted">3 sources &middot; salaries + market stall</p><p><a href="#/income">Income details &rarr;</a></p></article>
    <article class="card"><p class="card-label">Spent</p><p class="card-number">${money(spent)}</p><p class="muted">${money(planned - spent)} under the ${money(planned)} plan</p><p><a href="#/expenses">All expenses &rarr;</a></p></article>
    <article class="card"><p class="card-label">Saved</p><p class="card-number">${money(saved)}</p><p class="muted">${rate.toFixed(1)}% of income &middot; 6-month average 36.4%</p><p><a href="#/goals">Savings goals &rarr;</a></p></article>
    <article class="card"><p class="card-label">Bills still to pay</p><p class="card-number">${money(due.reduce((s, b) => s + b.amount, 0))}</p><p class="muted">${due.length} bills due by 28 November</p><p><a href="#/bills">Bills &amp; calendar &rarr;</a></p></article>
  </section>

  <section class="grid-2">
    <article class="panel">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(slices, 190)}
        <div class="donut-centre"><p class="card-label">Total spent</p><p class="donut-total">${money0(spent)}</p></div>
      </div>
      <ul class="legend">${slices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<strong>${s.text}</strong></li>`).join('')}</ul>
    </article>
    <article class="panel">
      <h2>Six months: income vs spending</h2>
      ${monthBars(state.history, 520, 260)}
      <p class="legend-inline"><span class="swatch" style="background:#2f6b4f"></span>Income <span class="swatch" style="background:#c98a2b"></span>Spending</p>
      <p class="muted">November is the lightest spending month since June, while income held at ${money0(6850)}.</p>
    </article>
  </section>

  <section class="grid-2">
    <article class="panel">
      <h2>Coming up: bills to pay</h2>
      <ul class="bill-list">${due.map((b) => `<li><span><strong>${b.name}</strong><br><span class="muted">${b.payee} &middot; due ${b.dueDay} Nov</span></span><strong>${money(b.amount)}</strong></li>`).join('')}</ul>
      <p><a href="#/bills">Open the bills calendar &rarr;</a></p>
    </article>
    <article class="panel">
      <h2>Savings goals</h2>
      ${topGoals.map((g) => `<div class="goal-row"><div class="goal-head"><strong>${g.name}</strong><span>${money(g.saved)} of ${money(g.target)}</span></div>${progressBar((g.saved / g.target) * 100, '#2f6b4f')}<p class="muted small">${pct(g.saved, g.target)}% there</p></div>`).join('')}
      <p class="muted">${money(goalsSavedTotal(state))} saved across ${state.goals.length} goals.</p>
      <p><a href="#/goals">All goals &rarr;</a></p>
    </article>
  </section>

  <section class="panel">
    <h2>Latest moves</h2>
    <table class="ledger">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((t) => `<tr><td>Nov ${t.day}</td><td>${esc(t.payee)}<br><span class="muted small">${esc(t.note)}</span></td><td>${t.category === 'income' ? 'Income' : (state.categories.find((c) => c.id === t.category) || {}).label || t.category}</td><td class="num ${t.category === 'income' ? 'in' : 'out'}">${t.category === 'income' ? '+' : '&minus;'}${money(t.amount)}</td></tr>`).join('')}</tbody>
    </table>
    <p><a href="#/expenses">See every transaction &rarr;</a></p>
  </section>`;
}
