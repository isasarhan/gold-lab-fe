import Title from "@/components/common/title";
import ViewReceiptModule from "@/modules/admin/receipts/view";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import Prefetch from "@/queries/prefetch";
import { receiptBatchOptions } from "@/queries/receipts";
import React, { FC } from "react";

export interface ViewReceiptPageProps {
  params: Promise<{ id: string }>;
}

const ViewReceiptPage: FC<ViewReceiptPageProps> = async ({ params }) => {
  const [{ id }, session] = await Promise.all([params, auth()]);
  const role = session?.user?.role;

  return (
    <>
      <Title text="Receipt Details" goBack={true} />
      <Prefetch queries={(http) => (canRead(role, "receipts") ? [receiptBatchOptions(id, http)] : [])}>
        <ViewReceiptModule key={id} id={id} canModify={canWrite(role, "receipts")} />
      </Prefetch>
    </>
  );
};

export default ViewReceiptPage;
