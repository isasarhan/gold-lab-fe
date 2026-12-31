"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { slipBalanceOptions } from "@/queries/balances";
import PrintSlipDialog, { PrintSlipDialogProps } from "./print-slip-dialog";
import { CustomerSlip } from "./print-slip";
import { slipBalances } from "./slip-balances";

export interface BalanceSlipDialogProps extends Omit<PrintSlipDialogProps, "slip" | "balanceStatus" | "onRetryBalance"> {
  /** The slip without its balance rows; this dialog adds them. */
  slip: CustomerSlip | null;
  customerId?: string;
  /** true when the customer's balance already includes this document. */
  saved: boolean;
  /** +1 invoice, -1 receipt. */
  sign: 1 | -1;
}

/** A print dialog that fetches the customer's balance each time it opens. */
const BalanceSlipDialog: FC<BalanceSlipDialogProps> = ({
  slip,
  customerId,
  saved,
  sign,
  open,
  onOpenChange,
  ...props
}) => {
  const [openedByTrigger, setOpenedByTrigger] = useState(false);
  const isOpen = open ?? openedByTrigger;

  const { data: balance, isFetching, isError, refetch } = useQuery({
    ...slipBalanceOptions(customerId ?? ""),
    enabled: isOpen && !!customerId,
  });
  const status = isFetching ? "loading" : isError ? "error" : "ready";

  const fullSlip = useMemo(
    () => slip && { ...slip, ...slipBalances(status === "ready" ? balance : null, slip.totals, { saved, sign }) },
    [slip, balance, status, saved, sign],
  );

  const handleOpenChange = (next: boolean) => {
    setOpenedByTrigger(next);
    onOpenChange?.(next);
  };

  return (
    <PrintSlipDialog
      {...props}
      slip={fullSlip}
      open={isOpen}
      onOpenChange={handleOpenChange}
      balanceStatus={status}
      onRetryBalance={() => refetch()}
    />
  );
};

export default BalanceSlipDialog;
