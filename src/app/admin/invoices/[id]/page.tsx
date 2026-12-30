import ViewInvoiceModule from "@/modules/admin/invoices/view";
import { getInvoiceById } from "@/network/external/invoices";
import { getBalanceByCustomer } from "@/network/external/balances";
import Title from "@/components/common/title";
import React, { FC } from "react";
export interface ViewInvoicePageProps {
  params: Promise<{ id: string }>;
}

const ViewInvoicePage: FC<ViewInvoicePageProps> = async ({ params }) => {
  const { id } = await params;
  const invoice = await getInvoiceById(id);
  const balance = invoice.customer?._id
    ? await getBalanceByCustomer(invoice.customer._id).catch(() => null)
    : null;

  return (
    <>
      <Title text="Invoice Details" goBack={true} />
      <ViewInvoiceModule invoice={invoice} balance={balance} />
    </>
  );
};

export default ViewInvoicePage;
