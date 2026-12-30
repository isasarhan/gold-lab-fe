"use client";
import { useCustomerSelect } from "@/hooks/use-customer-select";
import { useAddReceipts } from "@/queries/receipts";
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
import BalanceSlipDialog from "@/components/print/balance-slip-dialog";
import SlipPreviewButton from "@/components/print/slip-preview-button";
import { useSavePrintFlow } from "@/hooks/use-save-print-flow";
import { receiptSlip } from "@/modules/admin/receipts/components/receipt-slip";
import { logger } from "@/lib/logging";

const AddReceiptModule: FC = () => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const { customers, emptyText } = useCustomerSelect();
  const { mutateAsync: addReceipts } = useAddReceipts();
  const receiptForm = useForm<ReceiptValues>({
    mode: "onBlur",
    resolver: zodResolver(createReceiptSchema()),
    defaultValues: { ...RECEIPT_ITEM_DEFAULTS, date: new Date() },
  });

  const [receipts, setReceipts] = useState<ReceiptValues[]>([]);
  const flow = useSavePrintFlow();
  const [savedCustomer, setSavedCustomer] = useState<string>();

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
      const created = await addReceipts(batch.receipts);
      toast.success("Payments added successfully!");

      setSavedCustomer(batch.customer);
      // The print dialog fetches the new balance itself, so a failure there never looks like a failed save.
      flow.onSaved(
        receiptSlip({ ...batch, customerName: customerName(batch.customer) }),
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
        customersEmptyText={emptyText}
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
      <BalanceSlipDialog
        slip={flow.slip}
        customerId={savedCustomer}
        saved
        sign={-1}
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
