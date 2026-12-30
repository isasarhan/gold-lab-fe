import { BalanceAmounts } from "./print-slip";

interface SlipBalanceOptions {
  /** true when `balance` already includes this document (it was just saved). */
  saved: boolean;
  /** +1 when the document adds to the customer's balance (invoice), -1 when it reduces it (receipt). */
  sign: 1 | -1;
}

// Derives the رصيد سابق / رصيد حالي rows from the customer's balance record.
export const slipBalances = (
  balance: BalanceAmounts | null | undefined,
  totals: BalanceAmounts,
  { saved, sign }: SlipBalanceOptions,
): { previous: BalanceAmounts | null; current: BalanceAmounts | null } => {
  if (!balance) return { previous: null, current: null };
  const base = { gold: balance.gold, cash: balance.cash };
  const shift = (by: 1 | -1) => ({
    gold: base.gold + by * sign * totals.gold,
    cash: base.cash + by * sign * totals.cash,
  });
  return saved
    ? { previous: shift(-1), current: base }
    : { previous: base, current: shift(1) };
};
