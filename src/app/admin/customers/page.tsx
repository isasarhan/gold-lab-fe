import Title from "@/components/common/title";
import CustomersModule from "@/modules/admin/customers";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import { customerListOptions } from "@/queries/customers";
import { customerFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";

export interface CustomersPageProps {
  searchParams: Promise<PageSearchParams>;
}

const CustomersPage: FC<CustomersPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const canAdd = canWrite(session?.user?.role, 'customers');

  return (
    <>
      <Title
        text="All Customers"
        buttonText={canAdd ? "Add Customer" : undefined}
        url={canAdd ? "/admin/customers/add" : undefined}
      />
      <Prefetch queries={(http) => [customerListOptions(customerFilters(params), http)]}>
        <CustomersModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default CustomersPage;
