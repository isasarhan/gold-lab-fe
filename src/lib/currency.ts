// "negative" shows a minus only on real negatives: a rounding leftover is 0.00, not -0.00.
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "negative" });
const grams = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "negative" });

const exactGrams = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 3, signDisplay: "negative" });

/** 1234.5 as $1,234.50. */
export const formatUsd = (amount: number) => usd.format(amount);

/** 1234.5 as 1,234.50 gr. */
export const formatGrams = (weight: number) => `${grams.format(weight)} gr`;

/** Like `formatGrams`, but shows the milligrams when there are any: the factory counts them. */
export const formatExactGrams = (weight: number) => `${exactGrams.format(weight)} gr`;

/** An average karat, such as 748.67. Weights are whole milligrams, so more decimals are only rounding. */
export const formatKarat = (karat: number) => `${Number(karat.toFixed(2))}`;
