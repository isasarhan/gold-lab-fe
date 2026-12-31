const roundMg = (grams: number) => Math.round(grams * 1000) / 1000;

/** Pure gold in 995 (ramli), to the milligram. The same as `pureMg` in the API's factory-gold.ts. */
export const factoryPure = (weight: number, karat: number) => roundMg((weight * karat) / 995);

/** The karat of a weight with this much pure gold in it. */
export const karatOf = (weight: number, pure: number) => (weight > 0 ? (pure * 995) / weight : 0);

/** Adds up grams without ending at 0.30000000000000004. */
export const sumGrams = (weights: number[]) => roundMg(weights.reduce((total, weight) => total + weight, 0));
