import Title from "@/components/common/title";
import SuppliesModule from "@/modules/admin/supplies";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { PageSearchParams, supplierTransactionFilters } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import { supplierListOptions } from "@/queries/suppliers";
import { supplyListOptions } from "@/queries/supplies";
import React, { FC } from "react";

export interface SuppliesPageProps {
  searchParams: Promise<PageSearchParams>;
}

const SuppliesPage: FC<SuppliesPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'supplies');

  return (
    <>
      <Title
        text="All Supplies"
        buttonText={canAdd ? "Add Supply" : undefined}
        url={canAdd ? "/admin/supplies/add" : undefined}
      />
      <Prefetch
        queries={(http) => [
          supplierListOptions(http),
          ...(canRead(role, 'supplies') ? [supplyListOptions(supplierTransactionFilters(params), http)] : []),
        ]}
      >
        <SuppliesModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default SuppliesPage;
