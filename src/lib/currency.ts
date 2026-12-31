const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** 1234.5 as $1,234.50. */
export const formatUsd = (amount: number) => usd.format(amount);
