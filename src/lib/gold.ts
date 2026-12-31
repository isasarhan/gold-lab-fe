import { Karat } from "@/types/invoice";

// `gold` is pure gold (ramli): weight converted to 995, the Lebanese standard. Balances are counted in it.
// Swiss pure gold is 999.9, so it converts to a little more than its weight.
// The API has the same math in src/utils/gold.ts: change both together.

/** The Swiss ounce standard, and the purest gold there is. */
export const SWISS_KARAT = 999.9;

/** What customers usually pay in. Any other karat is allowed, but the receipt form asks first. */
export const USUAL_RECEIPT_KARATS = [740, 865, 910, 995, SWISS_KARAT];

const INVOICE_KARATS: Record<Karat, number> = { [Karat.K18]: 750, [Karat.K21]: 875, [Karat.K24]: 995 };

export const invoiceGold = (weight = 0, karat: Karat = Karat.K18) => (weight * INVOICE_KARATS[karat]) / 995;

/** 999.9 is converted to 995 (31.1 g is 31.25 g); every karat below 995 counts per 1000. */
export const receiptGold = (weight = 0, karat = 995) => {
  if (karat === 995) return weight;
  return (weight * karat) / (karat === SWISS_KARAT ? 995 : 1000);
};
