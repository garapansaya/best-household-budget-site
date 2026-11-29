// Money helpers: formatting and the totals every view derives from.
// All totals are computed from the live state, so adding, editing or
// deleting a transaction moves every figure on the site at once.

export function money(amount) {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(amount) {
  return '$' + Math.round(amount).toLocaleString('en-US');
}

export function pct(part, whole) {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

export function totalIncome(state) {
  return state.transactions
    .filter((t) => t.category === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent(state) {
  return state.transactions
    .filter((t) => t.category !== 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const t of state.transactions) {
    if (t.category === 'income') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetTotal(state) {
  return state.categories.reduce((sum, c) => sum + c.budget, 0);
}

export function savingsTotal(state) {
  return totalIncome(state) - totalSpent(state);
}

export function savingsRate(state) {
  const income = totalIncome(state);
  return income > 0 ? (savingsTotal(state) / income) * 100 : 0;
}

export function billsDue(state) {
  return state.bills.filter((b) => !b.paid);
}

export function billsDueTotal(state) {
  return billsDue(state).reduce((sum, b) => sum + b.amount, 0);
}

export function goalsSavedTotal(state) {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}
