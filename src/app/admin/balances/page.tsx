import Title from "@/components/common/title";
import BalancesModule from "@/modules/admin/balances";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import { balanceListOptions, balanceTotalsOptions } from "@/queries/balances";
import { balanceFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import { FC } from "react";

export interface BalancesPageProps {
  searchParams: Promise<PageSearchParams>;
}

const BalancesPage: FC<BalancesPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const canModify = canWrite(session?.user?.role, 'balances');

  return (
    <>
      <Title text="All Balances" />
      <Prefetch
        queries={(http) => [balanceTotalsOptions(http), balanceListOptions(balanceFilters(params), http)]}
      >
        <BalancesModule canModify={canModify} />
      </Prefetch>
    </>
  );
};

export default BalancesPage;
