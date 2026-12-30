import React from "react";
import { IOrder, ItemType } from "@/types/invoice";
import { parseInvoiceKarat } from "@/lib/parseKarat";
import { computeInvoiceTotals } from "@/lib/invoiceTotals";
import { fmt, SlipData } from "@/components/print/print-slip";
import { ITEM_TYPE_KEYS } from "@/components/print/print-config";
import { slipT } from "@/i18n/print-translator";

interface InvoiceSlipInput {
  invoiceNb: string;
  customerName: string;
  date: Date | string;
  orders: IOrder[];
}

const orderRamli = (order: IOrder) =>
  order.karat ? (order.weight * parseInvoiceKarat(order.karat)) / 995 : 0;

const orderAmount = (order: IOrder) =>
  order.weight * order.perGram + (order.perItem ?? 0) * (order.quantity ?? 0);

const itemTypeLabel = (type?: string) => {
  const key = type ? ITEM_TYPE_KEYS[type as ItemType] : undefined;
  return key ? slipT(`itemTypes.${key}`) : type ?? "";
};

const itemLabel = (order: IOrder) => {
  const parts = [itemTypeLabel(order.type), order.description].filter(Boolean);
  const qty = order.quantity > 1 ? ` ×${order.quantity}` : "";
  return parts.join(" - ") + qty;
};

const feeLabel = (order: IOrder) => (
  <>
    {order.perGram ? <div dir="ltr">{fmt(order.perGram)}</div> : null}
    {order.perItem ? <div>{fmt(order.perItem)} / {slipT("slip.perItem")}</div> : null}
  </>
);

// Builds the printable slip for an invoice (balances are added by the caller).
export const invoiceSlip = ({ invoiceNb, customerName, date, orders }: InvoiceSlipInput): SlipData => ({
  number: invoiceNb,
  customerName,
  date,
  columns: [
    { label: slipT("invoiceColumns.item"), width: "24%", align: "start" },
    { label: slipT("invoiceColumns.ramli") },
    { label: slipT("invoiceColumns.karat"), width: "11%" },
    { label: slipT("invoiceColumns.grossWeight") },
    { label: slipT("invoiceColumns.fee") },
    { label: slipT("invoiceColumns.amount") },
  ],
  rows: orders.map((order) => [
    itemLabel(order),
    fmt(orderRamli(order)),
    order.karat ?? "",
    fmt(order.weight),
    feeLabel(order),
    fmt(orderAmount(order)),
  ]),
  totals: computeInvoiceTotals(orders),
});
