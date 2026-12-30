import Title from "@/components/common/title";
import CustomersModule from "@/modules/admin/customers";
import axoisServer from "@/lib/axios-server";
import { getAllCustomers } from "@/network/external/customers";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import { ISearch } from "@/types/filter";
import React, { FC } from "react";

export interface CustomersPageProps {
  searchParams: Promise<ISearch>;
}

const CustomersPage: FC<CustomersPageProps> = async ({ searchParams }) => {
  const { query, page } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'customers');

  const data = await getAllCustomers({ searchTerm: query, page }, axoisServer);

  return (
    <>
      <Title
        text="All Customers"
        buttonText={canAdd ? "Add Customer" : undefined}
        url={canAdd ? "/admin/customers/add" : undefined}
      />
      <CustomersModule data={data} canModify={canAdd} />
    </>
  );
};

export default CustomersPage;
