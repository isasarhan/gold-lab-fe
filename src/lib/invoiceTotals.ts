import { Karat } from "@/types/invoice";
import { parseInvoiceKarat, parseReceiptKarat } from "./parseKarat";

interface TotalsOrder {
  weight: number;
  karat?: Karat;
  perGram: number;
  perItem: number;
  quantity: number;
}

// Mirrors the API's computeTotals: gold is the ramli (995) equivalent weight.
export const computeInvoiceTotals = (orders: TotalsOrder[]) =>
  orders.reduce(
    (total, order) => ({
      gold: total.gold + (order.weight * parseInvoiceKarat(order.karat!)) / 995,
      cash: total.cash + (order.weight * order.perGram + order.quantity * order.perItem),
    }),
    { gold: 0, cash: 0 },
  );

interface TotalsReceipt {
  weight?: number;
  karat?: number;
  cash?: number;
}

// Mirrors the API's receipt parseWeight: 995 counts as pure, otherwise weight * karat / 1000.
export const computeReceiptTotals = (receipts: TotalsReceipt[]) =>
  receipts.reduce<{ gold: number; cash: number }>(
    (total, receipt) => ({
      gold: total.gold + (receipt.weight ? receipt.weight * parseReceiptKarat(receipt.karat!) : 0),
      cash: total.cash + (receipt.cash || 0),
    }),
    { gold: 0, cash: 0 },
  );
