import Title from "@/components/common/title";
import BalancesModule from "@/modules/admin/balances";
import { getAllBalances, getBalancesTotal } from "@/network/external/balances";
import { BalancessSort } from "@/types/balance";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface BalancesPageProps {
  searchParams: Promise<{ query: string; page: number; sort: BalancessSort }>;
}

const BalancesPage: FC<BalancesPageProps> = async ({ searchParams }) => {
  const { query, page, sort } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canModify = canWrite(role, 'balances');

  const [data, total] = await Promise.all([
    getAllBalances({ searchTerm: query, page, sort }),
    getBalancesTotal(),
  ]);

  return (
    <>
      <Title text="All Balances" />
      <BalancesModule data={data} total={total} canModify={canModify} />
    </>
  );
};

export default BalancesPage;
