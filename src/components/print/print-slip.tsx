import React, { FC, ReactNode, Ref } from "react";
import { contentWidthMm, PRINT_LOCALE, PRINT_SIZES, PrintSize } from "./print-config";
import { slipT } from "@/i18n/print-translator";

export interface BalanceAmounts {
  gold: number;
  cash: number;
}

export interface SlipColumn {
  label: string;
  width?: string;
  align?: "start" | "center";
}

// Everything a printed slip needs; built by the invoice, receipt and handover adapters.
export interface SlipData {
  /** "تسليم / استلام بضاعة" when left out. */
  title?: string;
  number: string;
  customerName?: string;
  /** Instead of the customer: who gave and who received. */
  parties?: { label: string; value: string }[];
  date: Date | string;
  columns: SlipColumn[];
  rows: ReactNode[][];
  /** Without totals there's no gold and cash footer. */
  totals?: BalanceAmounts;
  previous?: BalanceAmounts | null;
  current?: BalanceAmounts | null;
  /** Blank rows are added up to this many. The paper size decides when left out. */
  minRows?: number;
  note?: string;
}

/** An invoice's or receipt's slip: always for a customer, with totals. */
export type CustomerSlip = SlipData & { customerName: string; totals: BalanceAmounts };

export interface PrintSlipProps {
  slip: SlipData;
  size: PrintSize;
  ref?: Ref<HTMLDivElement>;
}

export const fmt = (value?: number | null) =>
  value === undefined || value === null || Number.isNaN(value) ? "" : value.toFixed(2);

const formatDate = (value: Date | string) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getDate()} / ${d.getMonth() + 1} / ${d.getFullYear()}`;
};

const PrintSlip: FC<PrintSlipProps> = ({ slip, size, ref }) => {
  const { columns, rows, totals, previous, current } = slip;
  const parties = slip.parties ?? [{ label: slipT("slip.customer"), value: slip.customerName ?? "" }];
  const fillers = Math.max(0, (slip.minRows ?? PRINT_SIZES[size].minRows) - rows.length);
  // Footer: gold value | two label cells | cash value, spread over the table width.
  const side = Math.max(1, Math.floor((columns.length - 2) / 2));
  const rightSpan = columns.length - 2 - side;

  return (
    <div
      ref={ref}
      dir="rtl"
      lang={PRINT_LOCALE}
      className="print-slip"
      style={{ width: `${contentWidthMm(size)}mm` }}
    >
      <style>{`
        .print-slip { font-family: Arial, Tahoma, sans-serif; color: #000; background: #fff; font-size: 11pt; box-sizing: border-box; }
        .print-slip * { box-sizing: border-box; }
        .ps-head { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-bottom: 2.5mm; font-weight: bold; }
        .ps-title { text-align: center; font-size: 13pt; }
        .ps-nr { text-align: left; color: #a3243b; letter-spacing: 1px; direction: ltr; }
        .ps-meta { display: flex; justify-content: space-between; margin-bottom: 2.5mm; gap: 6mm; }
        .ps-meta span.value { border-bottom: 1px dotted #000; padding: 0 2mm; min-width: 30mm; display: inline-block; }
        .ps-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
        .ps-table thead { display: table-header-group; }
        .ps-table tr { break-inside: avoid; }
        .ps-table th, .ps-table td { border: 1px solid #999; padding: 1.2mm; text-align: center; height: 7mm; overflow-wrap: anywhere; }
        .ps-table th { font-weight: bold; border-bottom: 2px solid #666; }
        .ps-table td.start { text-align: right; }
        .ps-foot td { font-weight: bold; }
        .ps-foot .label { font-size: 9pt; white-space: nowrap; }
      `}</style>

      <div className="ps-head">
        <span />
        <span className="ps-title">{slip.title ?? slipT("slip.title")}</span>
        <span className="ps-nr">{slipT("slip.number")} {slip.number}</span>
      </div>

      <div className="ps-meta">
        {parties.map(({ label, value }) => (
          <div key={label}>
            {label}: <span className="value">{value}</span>
          </div>
        ))}
        <div>
          {slipT("slip.date")}: <span className="value" dir="ltr">{formatDate(slip.date)}</span>
        </div>
      </div>

      <table className="ps-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.label} style={col.width ? { width: col.width } : undefined}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className={columns[j]?.align === "start" ? "start" : undefined}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
          {Array.from({ length: fillers }).map((_, i) => (
            <tr key={`empty-${i}`}>
              {columns.map((col) => (
                <td key={col.label} />
              ))}
            </tr>
          ))}
        </tbody>
        {totals && <tbody className="ps-foot">
          <tr>
            <td colSpan={side}>{fmt(totals.gold)}</td>
            <td className="label">{slipT("slip.totalGold")}</td>
            <td className="label">{slipT("slip.totalCash")}</td>
            <td colSpan={rightSpan}>{fmt(totals.cash)}</td>
          </tr>
          <tr>
            <td colSpan={side}>{fmt(previous?.gold)}</td>
            <td colSpan={2} className="label">{slipT("slip.previousBalance")}</td>
            <td colSpan={rightSpan}>{fmt(previous?.cash)}</td>
          </tr>
          <tr>
            <td colSpan={side}>{fmt(current?.gold)}</td>
            <td colSpan={2} className="label">{slipT("slip.currentBalance")}</td>
            <td colSpan={rightSpan}>{fmt(current?.cash)}</td>
          </tr>
        </tbody>}
      </table>
      {slip.note && <p style={{ marginTop: "3mm" }}>{slipT("slip.note")}: {slip.note}</p>}
    </div>
  );
};

export default PrintSlip;
