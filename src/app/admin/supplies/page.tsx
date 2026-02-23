import Title from "@/components/common/title";
import SuppliesModule from "@/modules/admin/supplies";
import { getAllSuppliers } from "@/network/external/supplier";
import { getAllSupplies } from "@/network/external/supplies";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface SuppliesPageProps {
  searchParams: Promise<{
    query: string;
    supplier: string;
    startDate: string;
    endDate: string;
    page: number;
  }>;
}

const SuppliesPage: FC<SuppliesPageProps> = async ({ searchParams }) => {
  const { query, supplier, startDate, endDate, page } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'supplies');

  const [suppliers, supplies] = await Promise.all([
    getAllSuppliers({}),
    getAllSupplies({ searchTerm: query, page, supplier, startDate, endDate }),
  ]);

  return (
    <>
      <Title
        text="All Supplies"
        buttonText={canAdd ? "Add Supply" : undefined}
        url={canAdd ? "/admin/supplies/add" : undefined}
      />
      <SuppliesModule data={supplies} suppliers={suppliers} canModify={canAdd} />
    </>
  );
};

export default SuppliesPage;
