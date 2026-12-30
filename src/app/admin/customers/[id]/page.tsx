import Title from "@/components/common/title";
import CustomerAnalytics from "@/modules/admin/customers/analytics";
import ViewCustomerModule from "@/modules/admin/customers/view";
import { auth } from "@/auth";
import { canRead } from "@/lib/permissions";
import {
  customerOrderTypesOptions,
  customerReceiptsOptions,
  customerRevenueOptions,
} from "@/queries/analytics";
import { customerOptions } from "@/queries/customers";
import { analyticsFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";

export interface CustomerPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageSearchParams>;
}

const CustomerPage: FC<CustomerPageProps> = async ({ searchParams, params }) => {
  const [{ id }, search, session] = await Promise.all([params, searchParams, auth()]);
  const filters = analyticsFilters(search);
  // The API only gives the charts to some roles; the others still see the customer.
  const showAnalytics = !!session?.user?.isSuperAdmin || canRead(session?.user?.role, "analytics");

  return (
    <>
      <Title text="Customer Info" goBack={true} />
      <Prefetch
        queries={(http) => [
          customerOptions(id, http),
          ...(showAnalytics
            ? [
                customerRevenueOptions(id, filters.year, http),
                customerReceiptsOptions(id, filters.year, http),
                customerOrderTypesOptions(id, filters, http),
              ]
            : []),
        ]}
      >
        <ViewCustomerModule key={id} id={id} />
        {showAnalytics && <CustomerAnalytics key={`${id}-charts`} customerId={id} />}
      </Prefetch>
    </>
  );
};

export default CustomerPage;
