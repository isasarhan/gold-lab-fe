import { Karat } from "@/types/invoice";
import { invoiceGold, receiptGold } from "./gold";

interface TotalsOrder {
  weight: number;
  karat?: Karat;
  perGram: number;
  perItem: number;
  quantity: number;
}

// Mirrors the API's computeTotals.
export const computeInvoiceTotals = (orders: TotalsOrder[]) =>
  orders.reduce(
    (total, order) => ({
      gold: total.gold + invoiceGold(order.weight, order.karat),
      cash: total.cash + (order.weight * order.perGram + order.quantity * order.perItem),
    }),
    { gold: 0, cash: 0 },
  );

interface TotalsReceipt {
  weight?: number;
  karat?: number;
  cash?: number;
}

export const computeReceiptTotals = (receipts: TotalsReceipt[]) =>
  receipts.reduce<{ gold: number; cash: number }>(
    (total, receipt) => ({
      gold: total.gold + receiptGold(receipt.weight, receipt.karat),
      cash: total.cash + (receipt.cash || 0),
    }),
    { gold: 0, cash: 0 },
  );
