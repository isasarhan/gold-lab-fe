import Title from "@/components/common/title";
import PaymentsModule from "@/modules/admin/payments";
import { getAllSuppliers } from "@/network/external/supplier";
import { getAllSupplyPayments } from "@/network/external/supply-payments";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface PaymentsPageProps {
  searchParams: Promise<{
    query: string;
    supplier: string;
    startDate: string;
    endDate: string;
    page: number;
  }>;
}

const PaymentsPage: FC<PaymentsPageProps> = async ({ searchParams }) => {
  const { query, supplier, startDate, endDate, page } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'supply-payments');

  const [suppliers, payments] = await Promise.all([
    getAllSuppliers({}),
    getAllSupplyPayments({
      searchTerm: query,
      page,
      supplier,
      startDate,
      endDate,
    }),
  ]);

  return (
    <>
      <Title
        text="All Payments"
        buttonText={canAdd ? "Add Payment" : undefined}
        url={canAdd ? "/admin/payments/add" : undefined}
      />
      <PaymentsModule data={payments} suppliers={suppliers} canModify={canAdd} />
    </>
  );
};

export default PaymentsPage;
