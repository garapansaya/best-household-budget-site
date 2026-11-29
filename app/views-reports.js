// Reports view: the six-month record, the category table and the plain
// reading of the month — what went well, what to watch, what to do next.
import { money, pct, totalIncome, totalSpent, savingsRate, spentByCategory } from './money.js';
import { monthBars } from './charts.js';

export function renderReports(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const byCat = spentByCategory(state);
  const rows = [...state.history];
  const last = rows[rows.length - 1];
  const avgSpent = rows.reduce((s, m) => s + m.spent, 0) / rows.length;
  const avgSaved = rows.reduce((s, m) => s + (m.income - m.spent), 0) / rows.length;
  const best = rows.reduce((b, m) => (m.income - m.spent > b.income - b.spent ? m : b), rows[0]);
  const cats = [...state.categories].sort((a, b) => (byCat[b.id] || 0) - (byCat[a.id] || 0));

  return `
  <section class="page-head">
    <p class="eyebrow">June – November 2026</p>
    <h1>Reports</h1>
    <p class="lede">Six months of income and spending. November saved ${money(income - spent)} — the most of any month in the half year.</p>
  </section>

  <section class="cards">
    <article class="card"><p class="card-label">Average monthly spending</p><p class="card-number">${money(avgSpent)}</p><p class="muted">November: ${money(spent)}, ${money(avgSpent - spent)} below average</p></article>
    <article class="card"><p class="card-label">Average monthly saving</p><p class="card-number">${money(avgSaved)}</p><p class="muted">Six-month savings rate 36.4%</p></article>
    <article class="card"><p class="card-label">Best saving month</p><p class="card-number">${best.month} 2026</p><p class="muted">${money(best.income - best.spent)} saved (${pct(best.income - best.spent, best.income)}% of income)</p></article>
  </section>

  <section class="panel">
    <h2>Income vs spending, June to November</h2>
    ${monthBars(rows, 720, 280)}
    <p class="legend-inline"><span class="swatch" style="background:#2f6b4f"></span>Income <span class="swatch" style="background:#c98a2b"></span>Spending</p>
    <table class="ledger">
      <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Savings rate</th></tr></thead>
      <tbody>
        ${rows.map((m) => `<tr><td><strong>${m.month} 2026</strong></td><td class="num">${money(m.income)}</td><td class="num">${money(m.spent)}</td><td class="num in">${money(m.income - m.spent)}</td><td class="num">${pct(m.income - m.spent, m.income)}%</td></tr>`).join('')}
      </tbody>
    </table>
  </section>

  <section class="panel">
    <h2>November by category</h2>
    <table class="ledger">
      <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Left</th><th class="num">Share of spending</th></tr></thead>
      <tbody>
        ${cats.map((c) => { const s = byCat[c.id] || 0; return `<tr><td><span class="swatch" style="background:${c.color}"></span> ${c.label}</td><td class="num">${money(c.budget)}</td><td class="num">${money(s)}</td><td class="num ${s <= c.budget ? 'in' : 'out'}">${money(c.budget - s)}</td><td class="num">${pct(s, spent)}%</td></tr>`; }).join('')}
        <tr class="total-row"><td><strong>Total</strong></td><td class="num"><strong>${money(state.categories.reduce((x, c) => x + c.budget, 0))}</strong></td><td class="num"><strong>${money(spent)}</strong></td><td class="num"><strong>${money(state.categories.reduce((x, c) => x + c.budget, 0) - spent)}</strong></td><td class="num"><strong>100%</strong></td></tr>
      </tbody>
    </table>
    <p class="muted">Housing is 45% of all spending — rent is fixed, so the levers are groceries, dining and transport, which together are ${money((byCat.groceries || 0) + (byCat.dining || 0) + (byCat.transport || 0))} this month.</p>
  </section>

  <section class="panel">
    <h2>What November says</h2>
    <ul class="tips">
      ${state.tips.map((t) => `<li><strong>${t.title}.</strong> ${t.body}</li>`).join('')}
    </ul>
    <p class="muted">Savings rate this month: ${savingsRate(state).toFixed(1)}%. The household rule is simple: pay the goals first, then spend what is left of the plan.</p>
    <p><a href="#/">Back to the dashboard &rarr;</a></p>
  </section>`;
}
