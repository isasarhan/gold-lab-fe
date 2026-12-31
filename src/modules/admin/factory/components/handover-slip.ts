import { SlipData } from "@/components/print/print-slip";
import { slipFactoryName } from "@/i18n/factory-print-translator";
import { slipT } from "@/i18n/print-translator";
import { formatKarat } from "@/lib/currency";
import { IGoldHolder, IGoldMovement } from "@/types/factory";

const holder = (value: IGoldHolder | null) =>
  value ? [slipFactoryName("sections", value.section), value.employee?.name].filter(Boolean).join(" - ") : "";

/** Two decimals like the other slips, and the milligrams when there are any. */
const grams = (weight: number) => (Number.isInteger(Math.round(weight * 1000) / 10) ? weight.toFixed(2) : weight.toFixed(3));

/** The printable slip of one handover: من / إلى. */
export const handoverSlip = (movement: IGoldMovement): SlipData => ({
  title: slipT("handover.title"),
  number: `${movement.no}`,
  parties: [
    { label: slipT("handover.from"), value: holder(movement.from) },
    { label: slipT("handover.to"), value: holder(movement.to) },
  ],
  date: movement.date,
  minRows: 1,
  columns: [
    { label: slipT("handover.form"), width: "26%", align: "start" },
    { label: slipT("handover.color") },
    { label: slipT("handover.batchNo") },
    { label: slipT("handover.karat"), width: "11%" },
    { label: slipT("handover.weight") },
    { label: slipT("handover.ramli") },
    { label: slipT("handover.count"), width: "11%" },
  ],
  rows: [
    [
      slipFactoryName("forms", movement.form),
      movement.color ? slipFactoryName("colors", movement.color) : "",
      movement.batchNo ?? "",
      formatKarat(movement.karat),
      grams(movement.weight),
      grams(movement.pure),
      movement.count ?? "",
    ],
  ],
  note: movement.note ?? undefined,
});
