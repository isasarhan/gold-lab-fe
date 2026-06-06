import { FC } from "react";
import { redirect } from "next/navigation";
import Title from "@/components/common/title";
import EditInvoiceModule from "@/modules/admin/invoices/edit";
import { getInvoiceById } from "@/network/external/invoices";
import { getAllCustomers } from "@/network/external/customers";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export interface EditInvoicePageProps {
  params: Promise<{ id: string }>;
}

const EditInvoicePage: FC<EditInvoicePageProps> = async ({ params }) => {
  const { id } = await params;

  const session = await auth();
  if (!canWrite(session?.user?.role, "invoices")) {
    redirect(`/admin/invoices/${id}`);
  }

  const [invoice, customers] = await Promise.all([
    getInvoiceById(id),
    getAllCustomers({ pageSize: 100 }),
  ]);

  return (
    <>
      <Title text="Edit Invoice" goBack={true} />
      <EditInvoiceModule invoice={invoice} customers={customers.data} />
    </>
  );
};

export default EditInvoicePage;
