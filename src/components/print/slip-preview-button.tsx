"use client";
import React, { FC, useState } from "react";
import { useTranslations } from "next-intl";
import { getBalanceByCustomerClient } from "@/network/external/balances";
import PrintSlipDialog from "./print-slip-dialog";
import { SlipData } from "./print-slip";
import { slipBalances } from "./slip-balances";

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
  const [slip, setSlip] = useState<SlipData | null>(null);

  const handleOpenChange = async (open: boolean) => {
    if (!open) return;
    const { slip: draft, customerId } = getSlip();
    setSlip(draft);
    if (!customerId) return;
    const balance = await getBalanceByCustomerClient(customerId);
    setSlip({ ...draft, ...slipBalances(balance, draft.totals, { saved: false, sign }) });
  };

  return (
    <PrintSlipDialog
      slip={slip}
      title={title}
      description={t("draftNotice")}
      triggerLabel={t("preview")}
      disabled={disabled}
      onOpenChange={handleOpenChange}
    />
  );
};

export default SlipPreviewButton;
