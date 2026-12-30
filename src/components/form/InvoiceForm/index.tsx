import { useState, type FC, type ReactNode } from "react";
import { OrderValues } from "./validation";
import { computeInvoiceTotals } from "@/lib/invoiceTotals";
import { Card } from "@/components/ui/card";
import FormInput from "@/components/common/form/input";
import { Button } from "@/components/ui/button";
import FormAutocomplete from "@/components/common/form/autocomplete";
import { ICustomer } from "@/types/customer";
import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import FormActionBar from "@/components/common/form-action-bar";
import { IOrder, ItemType, Karat } from "@/types/invoice";
import FormTextArea from "@/components/common/form/textarea";
import OrderTable from "@/modules/admin/invoices/components/order-table";
import { UseFormReturn } from "react-hook-form";
import { Plus } from "lucide-react";

export const INVOICE_ITEM_DEFAULTS: Partial<OrderValues> = {
  karat: Karat.K18,
  perItem: 0,
  quantity: 1,
  weight: 0,
};

interface InvoiceFormProps {
  isLoading?: boolean;
  form: UseFormReturn<OrderValues>;
  /** The invoice's items; owned by the page. */
  orders: IOrder[];
  onOrdersChange: (orders: IOrder[]) => void;
  onSubmit: () => void | Promise<void>;
  onError?: (error: any) => void;
  customers: ICustomer[];
  /** What the customer list says while it's empty, e.g. while loading. */
  customersEmptyText?: string;
  submitLabel?: string;
  /** Extra page-level actions (e.g. a Preview button), shown in the top bar. */
  preview?: ReactNode;
  /** The current items were already saved: Save is disabled until they change. */
  saved?: boolean;
}
const InvoiceForm: FC<InvoiceFormProps> = ({
  form,
  customers,
  customersEmptyText,
  onSubmit,
  onError,
  isLoading,
  orders,
  onOrdersChange,
  submitLabel = "Save Invoice",
  preview,
  saved,
}) => {
  const { control, handleSubmit, watch } = form;
  const [saving, setSaving] = useState(false);

  const handleEditOrder = (order: IOrder, index: number) => {
    onOrdersChange(orders.filter((_, i) => i !== index));
    form.reset(order);
  };
  const handleDeleteOrder = (index: number) => {
    onOrdersChange(orders.filter((_, i) => i !== index));
  };
  const handleDiscardInvoice = () => {
    onOrdersChange([]);
    form.reset({ ...INVOICE_ITEM_DEFAULTS, date: new Date() });
  };
  const addToOrder = async (data: OrderValues) => {
    form.setValue("weight", 0);
    onOrdersChange([...orders, data]);
  };
  const handleSave = async () => {
    setSaving(true);
    try {
      await onSubmit();
    } finally {
      setSaving(false);
    }
  };

  const totals = computeInvoiceTotals(orders);

  return (
    <>
      <form onSubmit={handleSubmit(addToOrder, onError)} className="space-y-3">
        <FormActionBar
          summary={
            <>
              <span className="font-semibold text-foreground">{orders.length}</span>{" "}
              {orders.length === 1 ? "item" : "items"} ·{" "}
              <span className="font-semibold text-foreground">{totals.gold.toFixed(2)} gr</span> ·{" "}
              <span className="font-semibold text-foreground">{totals.cash.toFixed(2)} $</span>
            </>
          }
          extra={preview}
          saveLabel={submitLabel}
          onSave={handleSave}
          saving={saving || isLoading}
          saved={saved}
          canSave={orders.length > 0}
          discardTitle="Discard Invoice"
          discardDescription="Are you sure you want to discard this invoice? All items will be removed."
          onDiscard={handleDiscardInvoice}
        />
        <Card className="p-5">
          <h2 className="text-base font-semibold">Invoice details</h2>
          <div className="flex gap-3 flex-col lg:flex-row ">
            <div className="flex items-start lg:w-1/3">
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
            <div className="flex lg:w-1/3">
              <FormSelect
                control={control}
                name="type"
                label="Type"
                placeholder="Select Type"
                options={Object.values(ItemType).map((type) => ({
                  label: type,
                  value: type,
                }))}
              />
            </div>
            <div className="flex lg:w-1/3">
              <FormInput
                control={control}
                name="quantity"
                label="Quantity"
                defaultValue={1}
                placeholder="Enter quantity"
              />
            </div>
            <div className="flex lg:w-1/3">
              <FormSelect
                control={control}
                name="karat"
                label="Karat"
                defaultValue={watch("karat")}
                placeholder="Select Type"
                options={Object.values(Karat).map((karat) => ({
                  label: karat,
                  value: karat,
                }))}
              />
            </div>
          </div>
          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="flex lg:w-1/3">
              <FormInput
                control={control}
                name="weight"
                label="Weight"
                defaultValue={0}
                placeholder="Enter quantity"
              />
            </div>
            <div className="flex lg:w-1/3">
              <FormInput
                control={control}
                name="perGram"
                label="Per Gram"
                placeholder="Enter price per weight"
              />
            </div>
            <div className="flex lg:w-1/3">
              <FormInput
                control={control}
                name="perItem"
                label="Per Item"
                defaultValue={0}
                placeholder="Enter price per Item"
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
        <OrderTable
          orders={orders}
          onDelete={handleDeleteOrder}
          onEdit={handleEditOrder}
        />
      </form>
    </>
  );
};

export default InvoiceForm;
