"use client";
import { FC, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { useCustomerSelect } from "@/hooks/use-customer-select";
import { invoiceEditOptions, useUpdateInvoice } from "@/queries/invoices";
import { IInvoice, IOrder, Karat } from "@/types/invoice";
import { createOrderSchema } from "@/components/form/InvoiceForm/validation";
import InvoiceForm from "@/components/form/InvoiceForm";
import { logger } from "@/lib/logging";

interface EditInvoiceModuleProps {
  id: string;
}

const EditInvoiceModule: FC<EditInvoiceModuleProps> = ({ id }) => {
  const query = useQuery(invoiceEditOptions(id));

  return (
    <QueryContent query={query} skeleton={<FormSkeleton actionBar cards={[3, 6]} />}>
      {(invoice) => <EditInvoiceForm invoice={invoice} />}
    </QueryContent>
  );
};

const EditInvoiceForm: FC<{ invoice: IInvoice }> = ({ invoice }) => {
  const { customers, emptyText } = useCustomerSelect();
  const { mutateAsync: updateInvoice } = useUpdateInvoice();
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
      await updateInvoice({
        id: invoice._id,
        invoice: {
          // Only the fields the API accepts: saved lines also carry _id, createdAt, ...
          orders: orders.map(
            ({ weight, karat, perGram, perItem, type, quantity, description }) => ({
              customer,
              invoiceNb,
              date,
              weight,
              karat,
              perGram,
              perItem,
              type,
              quantity,
              description,
            }),
          ),
          invoiceNb,
          customer,
          date,
        },
      });
      toast.success("Invoice updated successfully!");
      router.push(`/admin/invoices/${invoice._id}`);
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <InvoiceForm
      form={orderForm}
      customers={customers}
      customersEmptyText={emptyText}
      onSubmit={handleSave}
      onError={handleError}
      orders={orders}
      onOrdersChange={setOrders}
      submitLabel="Update Invoice"
    />
  );
};

export default EditInvoiceModule;
