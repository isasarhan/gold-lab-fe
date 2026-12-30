"use client";
import React, { FC, useState } from "react";
import { useTranslations } from "next-intl";
import BalanceSlipDialog from "./balance-slip-dialog";
import { SlipData } from "./print-slip";

export interface SlipPreviewButtonProps {
  /** Called when the dialog opens, so the slip reflects the form at that moment. */
  getSlip: () => { slip: SlipData; customerId?: string };
  sign: 1 | -1;
  title: string;
  disabled?: boolean;
}

// Preview / print a document that is still being entered (not saved yet).
const SlipPreviewButton: FC<SlipPreviewButtonProps> = ({ getSlip, sign, title, disabled }) => {
  const t = useTranslations("print.dialog");
  const [draft, setDraft] = useState<{ slip: SlipData; customerId?: string } | null>(null);

  return (
    <BalanceSlipDialog
      slip={draft?.slip ?? null}
      customerId={draft?.customerId}
      saved={false}
      sign={sign}
      title={title}
      description={t("draftNotice")}
      triggerLabel={t("preview")}
      disabled={disabled}
      onOpenChange={(open) => open && setDraft(getSlip())}
    />
  );
};

export default SlipPreviewButton;
