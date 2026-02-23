import Title from "@/components/common/title";
import InvoicesModule from "@/modules/admin/invoices";
import { getAllCustomers } from "@/network/external/customers";
import { getAllInvoices } from "@/network/external/invoices";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface InvoicesPageProps {
  searchParams: Promise<{
    query: string;
    customer: string;
    startDate: string;
    endDate: string;
    page: number;
  }>;
}

const InvoicesPage: FC<InvoicesPageProps> = async ({ searchParams }) => {
  const { query, customer, startDate, endDate, page } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'invoices');

  // const data = await getAll({ searchTerm:query });
  const [customers, invoices] = await Promise.all([
    getAllCustomers({ pageSize: 100 }),
    getAllInvoices({ searchTerm: query, page, customer, startDate, endDate }),
  ]);

  return (
    <>
      <Title
        text="All Invoices"
        buttonText={canAdd ? "Add Invoice" : undefined}
        url={canAdd ? "/admin/invoices/add" : undefined}
      />
      <InvoicesModule data={invoices} customers={customers.data} canModify={canAdd} />
    </>
  );
};

export default InvoicesPage;
