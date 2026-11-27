// Seed data for the Hartley household sample. Every figure on screen is
// computed from this state, so edits stay consistent across all views.
export const TODAY = '2026-11-26';
export const MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', group: 'Needs', color: '#8a5a44' },
  { id: 'groceries', name: 'Groceries', group: 'Needs', color: '#3e7d4e' },
  { id: 'dining', name: 'Dining out', group: 'Wants', color: '#c46a2b' },
  { id: 'transport', name: 'Transport', group: 'Needs', color: '#476b8f' },
  { id: 'utilities', name: 'Utilities', group: 'Needs', color: '#7a6a9e' },
  { id: 'kids', name: 'Kids & school', group: 'Needs', color: '#b0526b' },
  { id: 'health', name: 'Health', group: 'Needs', color: '#4f8f8b' },
  { id: 'fun', name: 'Fun & days out', group: 'Wants', color: '#c19a2e' },
  { id: 'subs', name: 'Subscriptions', group: 'Wants', color: '#6b7f59' },
  { id: 'giving', name: 'Giving', group: 'Wants', color: '#96517e' },
];

let seq = 0;
function tx(date, kind, category, label, amount) {
  seq += 1;
  return { id: 't' + seq, date, kind, category, label, amount };
}

export function seedState() {
  seq = 0;
  return {
    openingChecking: 1376.12,
    cash: 120.0,
    budgets: {
      housing: 1650, groceries: 620, dining: 240, transport: 310,
      utilities: 260, kids: 180, health: 150, fun: 200, subs: 85, giving: 120,
    },
    transactions: [
      tx('2026-11-01', 'income', 'income', 'Salary — Maya', 3850.0),
      tx('2026-11-01', 'expense', 'housing', 'Rent — Maple St flat', 1650.0),
      tx('2026-11-02', 'expense', 'groceries', 'Market basket — weekly shop', 86.4),
      tx('2026-11-02', 'expense', 'subs', 'Music streaming', 11.99),
      tx('2026-11-03', 'expense', 'dining', 'Noodle bar lunch', 38.5),
      tx('2026-11-04', 'expense', 'transport', 'Fuel', 52.3),
      tx('2026-11-05', 'expense', 'transport', 'Bus passes (2)', 90.0),
      tx('2026-11-05', 'expense', 'subs', 'Cloud storage', 9.99),
      tx('2026-11-06', 'expense', 'groceries', 'Market basket — weekly shop', 112.75),
      tx('2026-11-06', 'expense', 'kids', 'School lunches', 65.0),
      tx('2026-11-07', 'expense', 'health', 'Pharmacy', 18.75),
      tx('2026-11-08', 'expense', 'dining', 'Pizza night', 54.0),
      tx('2026-11-08', 'expense', 'giving', 'Food bank donation', 50.0),
      tx('2026-11-09', 'expense', 'groceries', 'Corner store top-up', 64.2),
      tx('2026-11-09', 'expense', 'fun', 'Cinema tickets', 32.0),
      tx('2026-11-10', 'expense', 'utilities', 'Electric bill', 128.44),
      tx('2026-11-11', 'expense', 'utilities', 'Internet', 69.0),
      tx('2026-11-12', 'income', 'income', 'Freelance design — Maya', 420.0),
      tx('2026-11-12', 'expense', 'dining', 'Coffee and cake', 27.8),
      tx('2026-11-12', 'expense', 'subs', 'News subscription', 14.0),
      tx('2026-11-13', 'expense', 'groceries', 'Market basket — weekly shop', 98.3),
      tx('2026-11-14', 'expense', 'transport', 'Fuel', 47.85),
      tx('2026-11-15', 'income', 'income', 'Salary — Daniel', 2940.0),
      tx('2026-11-15', 'expense', 'kids', 'Art supplies', 23.4),
      tx('2026-11-16', 'expense', 'dining', 'Sushi takeaway', 62.4),
      tx('2026-11-16', 'expense', 'fun', 'Board game', 39.99),
      tx('2026-11-17', 'expense', 'groceries', 'Market basket — weekly shop', 121.55),
      tx('2026-11-18', 'expense', 'transport', 'Parking', 18.0),
      tx('2026-11-18', 'expense', 'health', 'Dentist copay', 45.0),
      tx('2026-11-19', 'expense', 'utilities', 'Water bill', 46.2),
      tx('2026-11-19', 'expense', 'giving', 'School fundraiser', 25.0),
      tx('2026-11-20', 'expense', 'groceries', 'Market basket — weekly shop', 74.9),
      tx('2026-11-20', 'expense', 'kids', 'Field trip fee', 30.0),
      tx('2026-11-20', 'expense', 'subs', 'Streaming bundle', 15.49),
      tx('2026-11-21', 'expense', 'dining', 'Brunch with friends', 44.25),
      tx('2026-11-22', 'expense', 'transport', 'Car repair deposit', 120.0),
      tx('2026-11-23', 'expense', 'groceries', 'Market basket — weekly shop', 88.15),
      tx('2026-11-23', 'expense', 'fun', 'Zoo tickets', 56.0),
      tx('2026-11-24', 'expense', 'dining', 'Bakery run', 31.9),
      tx('2026-11-25', 'expense', 'groceries', 'Corner store top-up', 41.6),
      tx('2026-11-04', 'expense', 'kids', 'School supplies', 18.2),
      tx('2026-11-14', 'expense', 'health', 'Vitamins', 22.6),
      tx('2026-11-21', 'expense', 'fun', 'Museum entry', 24.0),
      tx('2026-11-24', 'expense', 'transport', 'Tolls', 9.8),
      tx('2026-11-26', 'expense', 'groceries', 'Market basket — weekly shop', 54.3),
      tx('2026-11-26', 'expense', 'transport', 'Bus top-up', 12.5),
      tx('2026-11-26', 'expense', 'dining', 'Coffee with Sam', 13.4),
    ],
    bills: [
      { id: 'b1', name: 'Water', amount: 48.1, due: '2026-11-27', paid: false, autopay: false },
      { id: 'b2', name: 'Electric', amount: 132.6, due: '2026-11-28', paid: false, autopay: true },
      { id: 'b3', name: 'Internet', amount: 69.0, due: '2026-11-30', paid: false, autopay: true },
      { id: 'b4', name: 'Rent — Maple St flat', amount: 1650.0, due: '2026-12-01', paid: false, autopay: false },
      { id: 'b5', name: 'Phone (2 lines)', amount: 94.25, due: '2026-12-03', paid: false, autopay: true },
      { id: 'b6', name: 'Car insurance', amount: 168.0, due: '2026-12-05', paid: false, autopay: false },
      { id: 'b7', name: 'Electric (October)', amount: 128.44, due: '2026-11-10', paid: true, autopay: true },
      { id: 'b8', name: 'Internet (October)', amount: 69.0, due: '2026-11-11', paid: true, autopay: true },
      { id: 'b9', name: 'Gym (family)', amount: 39.0, due: '2026-11-29', paid: false, autopay: true },
      { id: 'b10', name: 'Childcare deposit', amount: 240.0, due: '2026-12-02', paid: false, autopay: false },
      { id: 'b11', name: 'Water (October)', amount: 46.2, due: '2026-11-19', paid: true, autopay: false },
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund', target: 9000, saved: 5640, monthContribution: 500, note: 'Three months of essentials' },
      { id: 'g2', name: 'Family trip to the coast', target: 2400, saved: 1150, monthContribution: 150, note: 'Booked for late January' },
      { id: 'g3', name: 'New laptop for Maya', target: 1300, saved: 860, monthContribution: 0, note: 'Replace the 2019 machine' },
      { id: 'g4', name: 'Holiday gifts', target: 600, saved: 240, monthContribution: 80, note: 'List of nine people, wrapped by Dec 20' },
    ],
    history: [
      { month: 'Jan', income: 6920, spent: 4015.3 },
      { month: 'Feb', income: 6920, spent: 3744.9 },
      { month: 'Mar', income: 7040, spent: 3988.2 },
      { month: 'Apr', income: 6980, spent: 3610.45 },
      { month: 'May', income: 7110, spent: 3855.7 },
      { month: 'Jun', income: 6980, spent: 3712.4 },
      { month: 'Jul', income: 7050, spent: 3890.15 },
      { month: 'Aug', income: 6980, spent: 3604.8 },
      { month: 'Sep', income: 7120, spent: 3748.25 },
      { month: 'Oct', income: 6980, spent: 3521.6 },
    ],
    octoberByCategory: {
      housing: 1650, groceries: 642.3, dining: 210.4, transport: 286.9,
      utilities: 231.75, kids: 142.0, health: 88.5, fun: 164.25, subs: 51.47, giving: 54.03,
    },
  };
}
