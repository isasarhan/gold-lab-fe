import { useState, type FC, type ReactNode } from "react";
import { ReceiptValues } from "./validation";
import { Card } from "@/components/ui/card";
import FormInput from "@/components/common/form/input";
import { Button } from "@/components/ui/button";
import FormAutocomplete from "@/components/common/form/autocomplete";
import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import FormActionBar from "@/components/common/form-action-bar";
import FormTextArea from "@/components/common/form/textarea";
import { computeReceiptTotals } from "@/lib/invoiceTotals";
import { UseFormReturn } from "react-hook-form";
import { Currency } from "@/types/receipts";
import { ICustomer } from "@/types/customer";
import ReceiptTable from "@/modules/admin/receipts/components/receipt-table";
import { Plus } from "lucide-react";

export const RECEIPT_ITEM_DEFAULTS: Partial<ReceiptValues> = {
  karat: 995,
  weight: 0,
  cash: 0,
  currency: Currency.Usd,
};

interface ReceiptFormProps {
  isLoading?: boolean;
  form: UseFormReturn<ReceiptValues>;
  /** The receipt's items; owned by the page. */
  receipts: ReceiptValues[];
  onReceiptsChange: (receipts: ReceiptValues[]) => void;
  onSubmit: () => void | Promise<void>;
  onError?: (error: any) => void;
  customers: ICustomer[];
  /** What the customer list says while it's empty, e.g. while loading. */
  customersEmptyText?: string;
  /** Extra page-level actions (e.g. a Preview button), shown in the top bar. */
  preview?: ReactNode;
  /** The current items were already saved: Save is disabled until they change. */
  saved?: boolean;
}
const ReceiptForm: FC<ReceiptFormProps> = ({
  form,
  customers,
  customersEmptyText,
  onSubmit,
  onError,
  isLoading,
  receipts,
  onReceiptsChange,
  preview,
  saved,
}) => {
  const { control, handleSubmit, reset } = form;
  const [saving, setSaving] = useState(false);

  const addToReceipts = async (data: ReceiptValues) => {
    reset({
      ...RECEIPT_ITEM_DEFAULTS,
      customer: data.customer,
      date: data.date,
      invoiceNb: data.invoiceNb,
    });
    onReceiptsChange([...receipts, data]);
  };
  const handleEditReceipt = (receipt: ReceiptValues, index: number) => {
    onReceiptsChange(receipts.filter((_, i) => i !== index));
    reset(receipt);
  };
  const handleDeleteReceipt = (index: number) => {
    onReceiptsChange(receipts.filter((_, i) => i !== index));
  };
  const handleDiscardReceipt = () => {
    onReceiptsChange([]);
    reset({ ...RECEIPT_ITEM_DEFAULTS, date: new Date() });
  };
  const handleSave = async () => {
    setSaving(true);
    try {
      await onSubmit();
    } finally {
      setSaving(false);
    }
  };

  const totals = computeReceiptTotals(receipts);

  return (
    <>
      <form
        onSubmit={handleSubmit(addToReceipts, onError)}
        className="space-y-3"
      >
        <FormActionBar
          summary={
            <>
              <span className="font-semibold text-foreground">{receipts.length}</span>{" "}
              {receipts.length === 1 ? "item" : "items"} ·{" "}
              <span className="font-semibold text-foreground">{totals.gold.toFixed(2)} gr</span> ·{" "}
              <span className="font-semibold text-foreground">{totals.cash.toFixed(2)} $</span>
            </>
          }
          extra={preview}
          saveLabel="Save Receipt"
          onSave={handleSave}
          saving={saving || isLoading}
          saved={saved}
          canSave={receipts.length > 0}
          discardTitle="Discard Receipt"
          discardDescription="Are you sure you want to discard this receipt? All items will be removed."
          onDiscard={handleDiscardReceipt}
        />
        <Card className="p-5">
          <h2 className="text-base font-semibold">Receipt details</h2>
          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="flex items-start lg:w-1/3 ">
              <FormAutocomplete
                control={control}
                name="customer"
                label="Customer"
                placeholder="Select customer"
                emptyText={customersEmptyText}
                options={customers.map((customer) => ({
                  key: customer._id,
                  value: customer._id!,
                  label: customer.name,
                }))}
              />
            </div>
            <div className="flex lg:w-1/3 ">
              <FormInput
                control={control}
                name="invoiceNb"
                label="Invoice #"
                placeholder="Enter invoice #"
              />
            </div>
            <div className="flex lg:w-1/3">
              <FormDate
                control={control}
                name="date"
                label="Date"
                defaultValue={new Date()}
                placeholder="Pick a date"
              />
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-semibold">Add item</h2>
          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="flex items-end lg:w-1/3">
              <FormInput
                control={control}
                name="weight"
                label="Weight"
                defaultValue={0}
                placeholder="Enter quantity"
              />
            </div>
            <div className="flex items-end lg:w-1/3">
              <FormInput
                control={control}
                name="karat"
                label="Karat"
                placeholder="Enter price per weight"
              />
            </div>
            <div className="flex items-end lg:w-1/3">
              <FormInput
                control={control}
                name="cash"
                label="Cash"
                defaultValue={0}
                placeholder="Enter quantity"
              />
            </div>
            <div className="flex items-end lg:w-1/6">
              <FormSelect
                control={control}
                name="currency"
                label="Currency"
                defaultValue={Currency.Usd}
                placeholder="Select Type"
                options={Object.values(Currency).map((currency) => ({
                  label: currency,
                  value: currency,
                }))}
              />
            </div>
          </div>
          <FormTextArea
            control={control}
            name="description"
            label="Description"
            placeholder="Enter description"
          />

          <div className="flex justify-end">
            <Button variant={"secondary"} type="submit">
              <Plus /> Add item
            </Button>
          </div>
        </Card>
        <ReceiptTable
          receipts={receipts}
          onDelete={handleDeleteReceipt}
          onEdit={handleEditReceipt}
        />
      </form>
    </>
  );
};

export default ReceiptForm;
