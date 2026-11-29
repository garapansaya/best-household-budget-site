// HearthLedger sample household: the Alvarez family, November 2026.
// Every figure below is one coherent month. Income $6,850.00, planned
// spending $4,340.00, actual spending $4,092.50, so $2,757.50 was saved.
// Each category's "spent" is exactly the sum of its transactions.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  members: ['Maya Alvarez', 'Jordan Alvarez', 'Sofia (9)', 'Leo (6)'],
  monthLabel: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6b4f', budget: 1850.0 },
  { id: 'groceries', label: 'Groceries', color: '#c98a2b', budget: 720.0 },
  { id: 'utilities', label: 'Utilities', color: '#3d7ea6', budget: 310.0 },
  { id: 'transport', label: 'Transport', color: '#7a5ea3', budget: 380.0 },
  { id: 'dining', label: 'Dining out', color: '#c25e4b', budget: 240.0 },
  { id: 'kids', label: 'Kids & school', color: '#4d9b8a', budget: 290.0 },
  { id: 'health', label: 'Health', color: '#a64d79', budget: 180.0 },
  { id: 'fun', label: 'Fun & streaming', color: '#8a7d3c', budget: 150.0 },
  { id: 'home', label: 'Home & garden', color: '#5b7a3a', budget: 120.0 },
  { id: 'clothing', label: 'Clothing', color: '#6b7c93', budget: 100.0 },
];

export const INCOME_SOURCES = [
  { id: 'inc-1', label: 'Salary — Maya Alvarez, teacher', amount: 4200.0, day: 1, note: 'Paid 1st of the month' },
  { id: 'inc-2', label: 'Salary — Jordan Alvarez, nurse', amount: 2350.0, day: 1, note: 'Paid 1st of the month' },
  { id: 'inc-3', label: 'Weekend market stall', amount: 300.0, day: 15, note: 'Homemade jams and pickles' },
];

// Expense transactions. Sums per category:
// housing 1850.00 · groceries 684.20 · utilities 296.40 · transport 342.10
// dining 218.75 · kids 265.00 · health 142.30 · fun 132.45 · home 96.80
// clothing 64.50 — total $4,092.50.
export const TRANSACTIONS = [
  { id: 't01', day: 1, payee: 'Alvarez Rentals', category: 'housing', note: 'November rent', amount: 1850.0 },
  { id: 't02', day: 1, payee: 'Maya Alvarez — salary', category: 'income', note: 'Teacher, November pay', amount: 4200.0 },
  { id: 't03', day: 1, payee: 'Jordan Alvarez — salary', category: 'income', note: 'Nurse, November pay', amount: 2350.0 },
  { id: 't04', day: 2, payee: 'StreamBundle', category: 'fun', note: 'Films, music and sport', amount: 24.99 },
  { id: 't05', day: 3, payee: 'FreshMart', category: 'groceries', note: 'Weekly shop', amount: 142.35 },
  { id: 't06', day: 4, payee: 'Shell', category: 'transport', note: 'Fuel, family car', amount: 85.0 },
  { id: 't07', day: 5, payee: 'Riverside Primary', category: 'kids', note: 'School lunch plan', amount: 120.0 },
  { id: 't08', day: 6, payee: 'Trattoria Roma', category: 'dining', note: 'Friday dinner out', amount: 42.5 },
  { id: 't09', day: 7, payee: 'GreenGrocer', category: 'groceries', note: 'Fruit and vegetables', amount: 98.4 },
  { id: 't10', day: 7, payee: 'City Pharmacy', category: 'health', note: 'Prescriptions', amount: 68.0 },
  { id: 't11', day: 8, payee: 'City Power', category: 'utilities', note: 'Electricity, October use', amount: 128.4 },
  { id: 't12', day: 8, payee: 'Hardware Store', category: 'home', note: 'Fix the garden gate', amount: 54.2 },
  { id: 't13', day: 9, payee: 'Book Corner', category: 'kids', note: 'School books for Sofia', amount: 85.0 },
  { id: 't14', day: 10, payee: 'Metro', category: 'transport', note: 'Travel card top-up', amount: 48.6 },
  { id: 't15', day: 10, payee: 'Thrift Shop', category: 'clothing', note: 'Winter coats for the kids', amount: 39.99 },
  { id: 't16', day: 11, payee: 'FreshMart', category: 'groceries', note: 'Weekly shop', amount: 121.1 },
  { id: 't17', day: 12, payee: 'FiberNet', category: 'utilities', note: 'Home broadband', amount: 59.0 },
  { id: 't18', day: 12, payee: 'Cineplex', category: 'fun', note: 'Family film night', amount: 38.5 },
  { id: 't19', day: 13, payee: 'Sushi Bar', category: 'dining', note: 'Lunch with friends', amount: 38.25 },
  { id: 't20', day: 14, payee: 'Shell', category: 'transport', note: 'Fuel, family car', amount: 64.5 },
  { id: 't21', day: 15, payee: 'Corner Market', category: 'groceries', note: 'Mid-week top-up', amount: 87.65 },
  { id: 't22', day: 15, payee: 'City Water', category: 'utilities', note: 'Water bill', amount: 46.2 },
  { id: 't23', day: 15, payee: 'Weekend market stall', category: 'income', note: 'Jams and pickles sold', amount: 300.0 },
  { id: 't24', day: 16, payee: 'Toy & Game Shop', category: 'fun', note: 'Board game for Leo', amount: 29.96 },
  { id: 't25', day: 17, payee: 'Sports Direct', category: 'kids', note: 'Football kit for Leo', amount: 60.0 },
  { id: 't26', day: 18, payee: 'Gas & Heat', category: 'utilities', note: 'Heating, November', amount: 62.8 },
  { id: 't27', day: 19, payee: 'Burger Joint', category: 'dining', note: 'Family dinner', amount: 56.0 },
  { id: 't28', day: 20, payee: 'FreshMart', category: 'groceries', note: 'Weekly shop', amount: 156.3 },
  { id: 't29', day: 21, payee: 'Bright Smile Dental', category: 'health', note: 'Check-up for Maya', amount: 74.3 },
  { id: 't30', day: 22, payee: 'AutoCare', category: 'transport', note: 'Annual car service', amount: 144.0 },
  { id: 't31', day: 23, payee: 'Garden Centre', category: 'home', note: 'Winter bulbs and soil', amount: 42.6 },
  { id: 't32', day: 24, payee: 'Community Theatre', category: 'fun', note: 'Saturday matinee', amount: 39.0 },
  { id: 't33', day: 25, payee: 'GreenGrocer', category: 'groceries', note: 'Fruit and vegetables', amount: 78.4 },
  { id: 't34', day: 26, payee: 'Basics Store', category: 'clothing', note: 'Socks and basics', amount: 24.51 },
  { id: 't35', day: 27, payee: 'Pizza Night', category: 'dining', note: 'Takeaway for four', amount: 82.0 },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 12000, saved: 8450, note: 'Six months of essentials, for peace of mind.' },
  { id: 'g2', name: 'Family holiday — Bali', target: 3600, saved: 2180, note: 'Flights and a week by the sea, July 2027.' },
  { id: 'g3', name: 'New washing machine', target: 850, saved: 620, note: 'The old one leaks. Replace it before spring.' },
  { id: 'g4', name: 'Education fund', target: 5000, saved: 1950, note: 'A little each month for Sofia and Leo.' },
];

// Bills for November. Paid: rent, electricity, internet, water ($2,083.60).
// Still to pay: mobile, insurance, gym, streaming ($265.99).
export const BILLS = [
  { id: 'b1', name: 'Rent', payee: 'Alvarez Rentals', amount: 1850.0, dueDay: 1, paid: true },
  { id: 'b2', name: 'Electricity', payee: 'City Power', amount: 128.4, dueDay: 8, paid: true },
  { id: 'b3', name: 'Internet', payee: 'FiberNet', amount: 59.0, dueDay: 12, paid: true },
  { id: 'b4', name: 'Water', payee: 'City Water', amount: 46.2, dueDay: 15, paid: true },
  { id: 'b5', name: 'Mobile — two lines', payee: 'CellPlus', amount: 84.0, dueDay: 18, paid: false },
  { id: 'b6', name: 'Home insurance', payee: 'SafeHome', amount: 112.0, dueDay: 22, paid: false },
  { id: 'b7', name: 'Gym', payee: 'FitLife', amount: 45.0, dueDay: 25, paid: false },
  { id: 'b8', name: 'Streaming bundle', payee: 'StreamBundle', amount: 24.99, dueDay: 28, paid: false },
];

// June to November 2026: income and spending per month.
export const MONTHLY_HISTORY = [
  { month: 'Jun', income: 6550, spent: 4310 },
  { month: 'Jul', income: 6700, spent: 4480 },
  { month: 'Aug', income: 6850, spent: 4260 },
  { month: 'Sep', income: 6850, spent: 4520 },
  { month: 'Oct', income: 6850, spent: 4180 },
  { month: 'Nov', income: 6850, spent: 4092.5 },
];

export const TIPS = [
  { title: 'Groceries came in $35.80 under budget', body: 'Four weekly shops and two top-ups, and nothing wasted. Keep the same list next month and move the saving to the holiday fund.' },
  { title: 'Dining out is down 18% on October', body: 'Three meals out and one takeaway cost $218.75. One more home-cooked Friday a month would free about $40.' },
  { title: 'The car service was the month’s one-off', body: 'Transport would have been $198.10 without the $144 annual service. Next November, set that money aside in October.' },
  { title: 'Savings rate hit 40.3% — the best this year', body: 'Income $6,850 minus spending $4,092.50 leaves $2,757.50 saved. The six-month average is 36.4%.' },
];
