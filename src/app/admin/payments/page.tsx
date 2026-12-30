import Title from "@/components/common/title";
import PaymentsModule from "@/modules/admin/payments";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { PageSearchParams, supplierTransactionFilters } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import { supplierListOptions } from "@/queries/suppliers";
import { supplyPaymentListOptions } from "@/queries/supply-payments";
import React, { FC } from "react";

export interface PaymentsPageProps {
  searchParams: Promise<PageSearchParams>;
}

const PaymentsPage: FC<PaymentsPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'supply-payments');

  return (
    <>
      <Title
        text="All Payments"
        buttonText={canAdd ? "Add Payment" : undefined}
        url={canAdd ? "/admin/payments/add" : undefined}
      />
      <Prefetch
        queries={(http) => [
          supplierListOptions(http),
          ...(canRead(role, 'supply-payments') ? [supplyPaymentListOptions(supplierTransactionFilters(params), http)] : []),
        ]}
      >
        <PaymentsModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default PaymentsPage;
