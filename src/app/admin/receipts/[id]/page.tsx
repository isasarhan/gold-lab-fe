import Title from "@/components/common/title";
import ViewReceiptModule from "@/modules/admin/receipts/view";
import { getAllReceipts, getReceiptById } from "@/network/external/receipts";
import { getBalanceByCustomer } from "@/network/external/balances";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import { IِReceipt } from "@/types/receipts";
import React, { FC } from "react";

export const dynamic = "force-dynamic";

export interface ViewReceiptPageProps {
  params: Promise<{ id: string }>;
}

// A receipt "batch" is every receipt line saved for the same customer + invoice #.
const ViewReceiptPage: FC<ViewReceiptPageProps> = async ({ params }) => {
  const { id } = await params;
  const receipt: IِReceipt = await getReceiptById(id);
  const customerId = receipt.customer?._id;

  const [batch, balance, session] = await Promise.all([
    customerId
      ? getAllReceipts({ customer: customerId, invoiceNb: receipt.invoiceNb, pageSize: 100 })
      : Promise.resolve({ data: [receipt] }),
    customerId ? getBalanceByCustomer(customerId).catch(() => null) : Promise.resolve(null),
    auth(),
  ]);

  return (
    <>
      <Title text="Receipt Details" goBack={true} />
      <ViewReceiptModule
        receipt={receipt}
        lines={batch.data?.length ? batch.data : [receipt]}
        balance={balance}
        canModify={canWrite(session?.user?.role, "receipts")}
      />
    </>
  );
};

export default ViewReceiptPage;
