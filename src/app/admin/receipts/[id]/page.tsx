import Title from "@/components/common/title";
import ViewReceiptModule from "@/modules/admin/receipts/view";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface ViewReceiptPageProps {
  params: Promise<{ id: string }>;
}

const ViewReceiptPage: FC<ViewReceiptPageProps> = async ({ params }) => {
  const [{ id }, session] = await Promise.all([params, auth()]);

  return (
    <>
      <Title text="Receipt Details" goBack={true} />
      <ViewReceiptModule key={id} id={id} canModify={canWrite(session?.user?.role, "receipts")} />
    </>
  );
};

export default ViewReceiptPage;
