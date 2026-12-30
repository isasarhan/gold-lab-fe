"use client";
import { FC, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import { updateInvoice } from "@/network/external/invoices";
import { ICustomer } from "@/types/customer";
import { IInvoice, IOrder, Karat } from "@/types/invoice";
import { createOrderSchema } from "@/components/form/InvoiceForm/validation";
import InvoiceForm from "@/components/form/InvoiceForm";
import { logger } from "@/lib/logging";

interface EditInvoiceModuleProps {
  customers: ICustomer[];
  invoice: IInvoice;
}

const EditInvoiceModule: FC<EditInvoiceModuleProps> = ({
  customers,
  invoice,
}) => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const router = useRouter();

  const [orders, setOrders] = useState<IOrder[]>(() =>
    invoice.orders.map((order) => ({
      ...order,
      customer: invoice.customer._id!,
      date: new Date(order.date),
    })),
  );

  const orderForm = useForm({
    resolver: zodResolver(createOrderSchema()),
    defaultValues: {
      customer: invoice.customer._id,
      invoiceNb: invoice.invoiceNb,
      date: new Date(invoice.date),
      karat: Karat.K18,
      perItem: 0,
      quantity: 1,
      weight: 0,
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSave = async () => {
    try {
      const { customer, invoiceNb, date } = orderForm.getValues();
      await updateInvoice(invoice._id, {
        orders: orders.map((order) => ({ ...order, customer })),
        invoiceNb,
        customer,
        date,
      }).then(() => {
        toast.success("Invoice updated successfully!");
        router.push(`/admin/invoices/${invoice._id}`);
        router.refresh();
      });
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <InvoiceForm
      form={orderForm}
      customers={customers}
      onSubmit={handleSave}
      onError={handleError}
      orders={orders}
      onOrdersChange={setOrders}
      submitLabel="Update Invoice"
    />
  );
};

export default EditInvoiceModule;
