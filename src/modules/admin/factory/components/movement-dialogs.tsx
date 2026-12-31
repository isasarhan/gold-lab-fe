"use client";
import React, { FC, useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import PrintSlipDialog from "@/components/print/print-slip-dialog";
import { formatExactGrams, formatKarat } from "@/lib/currency";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import { useReverseGoldMovement } from "@/queries/factory";
import { IGoldMovement } from "@/types/factory";
import { DateTime, Grams, Holder, Ltr, useHolderText } from "./gold-text";
import { handoverSlip } from "./handover-slip";

const ReverseDialog: FC<{ movement: IGoldMovement; onClose: () => void }> = ({ movement, onClose }) => {
  const t = useTranslations("factory.movements");
  const holderText = useHolderText();
  const { idFor } = useRequestId();
  const { mutateAsync: reverse } = useReverseGoldMovement();
  const { _id: id, no, weight, from, to } = movement;

  return (
    <ConfirmDeleteDialog
      title={t("reverseTitle", { no })}
      description={t("reverseText", {
        // Isolated, so the number and its unit keep their order inside Arabic text.
        weight: `\u2066${formatExactGrams(weight)}\u2069`,
        from: holderText(from),
        to: holderText(to),
      })}
      confirmText={t("reverse")}
      onConfirm={async () => {
        await reverse({ id, requestId: idFor(id) });
        toast.success(t("reversedToast", { no }));
      }}
      onClose={onClose}
    />
  );
};

export interface MovementDialogsProps {
  /** The entry whose details are open. */
  movement: IGoldMovement | null;
  canModify: boolean;
  onClose: () => void;
}

/** The details of one entry, and the question before reversing it. */
const MovementDialogs: FC<MovementDialogsProps> = ({ movement, canModify, onClose }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const [reversing, setReversing] = useState<IGoldMovement | null>(null);
  const [printing, setPrinting] = useState<IGoldMovement | null>(null);
  // Reversed as a whole, on their own page.
  const record = movement?.meltId ? "melting" : movement?.closingId ? "closing" : undefined;

  return (
    <>
      {movement && (
        <RecordDetailsDialog
          title={t("movements.entry", { no: movement.no })}
          fields={[
            {
              label: t("fields.kind"),
              value: [
                name("kinds", movement.kind),
                movement.reversedBy && t("movements.reversed"),
                movement.reversalOf && t("movements.reversalOf"),
              ].filter(Boolean).join(" · "),
            },
            { label: t("fields.date"), value: <DateTime value={movement.date} /> },
            { label: t("fields.line"), value: name("lines", movement.line) },
            { label: t("fields.from"), value: <Holder holder={movement.from} kind={movement.kind} /> },
            { label: t("fields.to"), value: <Holder holder={movement.to} kind={movement.kind} /> },
            ...(movement.recoveredFrom ? [{ label: t("losses.dustFrom"), value: name("sections", movement.recoveredFrom) }] : []),
            ...(record
              ? [{
                  label: t("movements.partOf"),
                  value: <Link className="underline" href={`/admin/factory/${record}`}>{t(`${record}.title`)}</Link>,
                }]
              : []),
            { label: t("fields.weight"), value: <Grams value={movement.weight} /> },
            { label: t("fields.karat"), value: <Ltr>{`${movement.karatGroup} (${formatKarat(movement.karat)})`}</Ltr> },
            { label: t("fields.pure"), value: <Grams value={movement.pure} /> },
            { label: t("fields.count"), value: movement.count },
            { label: t("fields.form"), value: name("forms", movement.form) },
            { label: t("fields.color"), value: movement.color && name("colors", movement.color) },
            { label: t("fields.batchNo"), value: movement.batchNo },
            { label: t("fields.note"), value: movement.note },
            { label: t("fields.createdBy"), value: movement.createdBy?.name },
          ]}
          actions={[
            ...(movement.kind === "transfer" ? [{ label: t("movements.print"), onClick: () => setPrinting(movement) }] : []),
            ...(canModify && !movement.reversedBy && movement.kind !== "reversal" && !record
              ? [{ label: t("movements.reverse"), onClick: () => setReversing(movement) }]
              : []),
          ]}
          onClose={onClose}
        />
      )}
      {printing && (
        <PrintSlipDialog
          open
          onOpenChange={(open) => !open && setPrinting(null)}
          slip={handoverSlip(printing)}
          title={t("movements.slip", { no: printing.no })}
        />
      )}
      {reversing && <ReverseDialog movement={reversing} onClose={() => setReversing(null)} />}
    </>
  );
};

export default MovementDialogs;
