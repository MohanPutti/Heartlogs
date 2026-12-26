export const PLANS = {
  monthly: { label: "Monthly", amount: 9900, days: 30, price: "₹99" },
  yearly: { label: "Yearly", amount: 79900, days: 365, price: "₹799" },
} as const;

export type PlanId = keyof typeof PLANS;
