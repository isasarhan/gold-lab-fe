import { parseReceiptKarat } from "@/lib/parseKarat";
import { computeReceiptTotals } from "@/lib/invoiceTotals";
import { fmt, SlipData } from "@/components/print/print-slip";
import { slipT } from "@/i18n/print-translator";
import { Currency } from "@/types/receipts";

interface ReceiptSlipInput {
  invoiceNb: string;
  customerName: string;
  date: Date | string;
  receipts: ReceiptSlipLine[];
}

// Works for draft form values and saved receipts alike.
interface ReceiptSlipLine {
  weight?: number;
  karat?: number;
  cash?: number;
  currency?: Currency;
  description?: string;
}

// Builds the printable slip for a receipt batch (balances are added by the caller).
export const receiptSlip = ({ invoiceNb, customerName, date, receipts }: ReceiptSlipInput): SlipData => ({
  number: invoiceNb,
  customerName,
  date,
  columns: [
    { label: slipT("receiptColumns.description"), width: "26%", align: "start" },
    { label: slipT("receiptColumns.weight") },
    { label: slipT("receiptColumns.karat"), width: "11%" },
    { label: slipT("receiptColumns.ramli") },
    { label: slipT("receiptColumns.amount") },
    { label: slipT("receiptColumns.currency"), width: "11%" },
  ],
  rows: receipts.map((receipt) => [
    receipt.description ?? "",
    receipt.weight ? fmt(receipt.weight) : "",
    receipt.weight ? String(receipt.karat ?? "") : "",
    receipt.weight ? fmt(receipt.weight * parseReceiptKarat(receipt.karat ?? 995)) : "",
    receipt.cash ? fmt(receipt.cash) : "",
    receipt.cash ? receipt.currency ?? "" : "",
  ]),
  totals: computeReceiptTotals(receipts),
});
