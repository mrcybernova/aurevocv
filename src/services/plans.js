export const NGN_RATE = 1550;

export const PLANS = [
  {
    id: "week",
    label: "1 Week",
    amount: 1.0,
    currency: "USD",
    nairaAmount: Math.round(1.0 * NGN_RATE),
    billing: "Weekly",
  },
  {
    id: "biweek",
    label: "2 Weeks",
    amount: 3.0,
    currency: "USD",
    nairaAmount: Math.round(3.0 * NGN_RATE),
    billing: "Every 2 weeks",
  },
  {
    id: "month",
    label: "1 Month",
    amount: 4.8,
    currency: "USD",
    nairaAmount: Math.round(4.8 * NGN_RATE),
    billing: "Monthly",
  },
];

export function getPlanById(id) {
  const plan = PLANS.find((p) => p.id === id);
  if (!plan) throw new Error(`Unknown plan id: ${id}`);
  return plan;
}

export function formatNaira(amount) {
  return "₦" + amount.toLocaleString("en-NG");
}
