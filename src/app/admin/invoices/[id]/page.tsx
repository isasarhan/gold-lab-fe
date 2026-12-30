import ViewInvoiceModule from "@/modules/admin/invoices/view";
import Title from "@/components/common/title";
import React, { FC } from "react";
export interface ViewInvoicePageProps {
  params: Promise<{ id: string }>;
}

const ViewInvoicePage: FC<ViewInvoicePageProps> = async ({ params }) => {
  const { id } = await params;

  return (
    <>
      <Title text="Invoice Details" goBack={true} />
      <ViewInvoiceModule key={id} id={id} />
    </>
  );
};

export default ViewInvoicePage;
