import AdminDashboardModule from "@/modules/admin/dashboard";
import { DASHBOARD_PAGE_SIZE } from "@/modules/admin/dashboard/page-size";
import { balanceTotalsOptions } from "@/queries/balances";
import { customerListOptions, customerTypesOptions } from "@/queries/customers";
import { customerFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";

export interface DashboardPageProps {
  searchParams: Promise<PageSearchParams>;
}

const DashboardPage: FC<DashboardPageProps> = async ({ searchParams }) => {
  const filters = customerFilters(await searchParams);

  return (
    <Prefetch
      queries={(http) => [
        balanceTotalsOptions(http),
        customerTypesOptions(http),
        customerListOptions({ ...filters, pageSize: DASHBOARD_PAGE_SIZE }, http),
      ]}
    >
      <AdminDashboardModule />
    </Prefetch>
  );
};

export default DashboardPage;
