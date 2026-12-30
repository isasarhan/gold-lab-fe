import { FC } from "react";
import { redirect } from "next/navigation";
import Title from "@/components/common/title";
import EditInvoiceModule from "@/modules/admin/invoices/edit";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

export interface EditInvoicePageProps {
  params: Promise<{ id: string }>;
}

const EditInvoicePage: FC<EditInvoicePageProps> = async ({ params }) => {
  const { id } = await params;

  const session = await auth();
  if (!canWrite(session?.user?.role, "invoices")) {
    redirect(`/admin/invoices/${id}`);
  }

  return (
    <>
      <Title text="Edit Invoice" goBack={true} />
      <EditInvoiceModule key={id} id={id} />
    </>
  );
};

export default EditInvoicePage;
