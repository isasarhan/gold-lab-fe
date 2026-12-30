"use client";
import { addReceiptBulk } from "@/network/external/receipts";
import { getBalanceByCustomerClient } from "@/network/external/balances";
import { ICustomer } from "@/types/customer";
import React, { FC, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import ReceiptForm, { RECEIPT_ITEM_DEFAULTS } from "@/components/form/ReceiptForm";
import {
  createReceiptSchema,
  ReceiptValues,
} from "@/components/form/ReceiptForm/validation";
import AddAnotherDialog from "@/components/common/add-another-dialog";
import PrintSlipDialog from "@/components/print/print-slip-dialog";
import SlipPreviewButton from "@/components/print/slip-preview-button";
import { useSavePrintFlow } from "@/hooks/use-save-print-flow";
import { slipBalances } from "@/components/print/slip-balances";
import { receiptSlip } from "@/modules/admin/receipts/components/receipt-slip";
import { logger } from "@/lib/logging";

export interface AddReceiptModuleProps {
  customers: ICustomer[];
}

const AddReceiptModule: FC<AddReceiptModuleProps> = ({ customers }) => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const receiptForm = useForm<ReceiptValues>({
    mode: "onBlur",
    resolver: zodResolver(createReceiptSchema()),
    defaultValues: { ...RECEIPT_ITEM_DEFAULTS, date: new Date() },
  });

  const [receipts, setReceipts] = useState<ReceiptValues[]>([]);
  const flow = useSavePrintFlow();

  const handleReceiptsChange = (next: ReceiptValues[]) => {
    setReceipts(next);
    flow.onItemsChange();
  };

  const customerName = (id?: string) =>
    customers.find((c) => c._id === id)?.name ?? "";

  // Customer / invoice # / date come from the details card and apply to every item.
  const withHeader = () => {
    const { customer, invoiceNb, date } = receiptForm.getValues();
    return {
      customer,
      invoiceNb,
      date,
      receipts: receipts.map((receipt) => ({ ...receipt, customer, invoiceNb, date })),
    };
  };

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async () => {
    const batch = withHeader();
    try {
      const created = await addReceiptBulk(batch.receipts);
      toast.success("Payments added successfully!");

      const base = receiptSlip({ ...batch, customerName: customerName(batch.customer) });
      const balance = await getBalanceByCustomerClient(batch.customer);
      flow.onSaved(
        { ...base, ...slipBalances(balance, base.totals, { saved: true, sign: -1 }) },
        Array.isArray(created) ? created[0]?._id : undefined,
      );
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const startNewReceipt = () => {
    setReceipts([]);
    receiptForm.reset({ ...RECEIPT_ITEM_DEFAULTS, date: new Date() });
    flow.startNew();
  };

  return (
    <>
      <ReceiptForm
        form={receiptForm}
        receipts={receipts}
        onReceiptsChange={handleReceiptsChange}
        customers={customers}
        onSubmit={handleSave}
        onError={handleError}
        saved={flow.saved}
        preview={
          <SlipPreviewButton
            title="Receipt preview"
            sign={-1}
            disabled={receipts.length === 0}
            getSlip={() => {
              const batch = withHeader();
              return {
                slip: receiptSlip({ ...batch, customerName: customerName(batch.customer) }),
                customerId: batch.customer,
              };
            }}
          />
        }
      />
      <PrintSlipDialog
        slip={flow.slip}
        title={`Receipt #${flow.slip?.number ?? ""} saved`}
        description="The receipt was saved. Print it now, or close this window to continue."
        open={flow.printOpen}
        onOpenChange={flow.onPrintOpenChange}
      />
      <AddAnotherDialog
        open={flow.askOpen}
        onOpenChange={flow.onAskOpenChange}
        onConfirm={startNewReceipt}
        title="Add a new receipt?"
        description="Yes clears the form for a new receipt. No keeps this receipt on screen."
        confirmLabel="Yes, new receipt"
        extra={
          flow.savedId && (
            <Button asChild variant="link" className="px-0">
              <Link href={`/admin/receipts/${flow.savedId}`}>View receipt</Link>
            </Button>
          )
        }
      />
    </>
  );
};

export default AddReceiptModule;
