import ViewInvoiceModule from "@/modules/admin/invoices/view";
import Title from "@/components/common/title";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { invoiceOptions } from "@/queries/invoices";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";
export interface ViewInvoicePageProps {
  params: Promise<{ id: string }>;
}

const ViewInvoicePage: FC<ViewInvoicePageProps> = async ({ params }) => {
  const [{ id }, session] = await Promise.all([params, auth()]);

  return (
    <>
      <Title text="Invoice Details" goBack={true} />
      <Prefetch queries={(http) => (canRead(session?.user?.role, "invoices") ? [invoiceOptions(id, http)] : [])}>
        <ViewInvoiceModule key={id} id={id} canModify={canWrite(session?.user?.role, "invoices")} />
      </Prefetch>
    </>
  );
};

export default ViewInvoicePage;
