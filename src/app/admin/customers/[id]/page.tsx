import Title from "@/components/common/title";
import CustomerAnalytics from "@/modules/admin/customers/analytics";
import ViewCustomerModule from "@/modules/admin/customers/view";
import {
  findCustomerOrderTypes,
  findTotalYearPayments,
  findTotalYearRevenue,
} from "@/network/external/analytics";
import { getCustomerById } from "@/network/external/customers";
import React, { FC } from "react";

export interface UsersPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    year?: string;
    month?: string;
    startDate?: string;
    endDate?: string;
  }>;
}

const UserPage: FC<UsersPageProps> = async ({ searchParams, params }) => {
  const { id } = await params;
  const { year, month, startDate, endDate } = await searchParams;

  const [customer, revenue, receipts, orderTypes] = await Promise.all([
    getCustomerById(id),
    findTotalYearRevenue({ customerId: id, year }),
    findTotalYearPayments({ customerId: id, year }),
    findCustomerOrderTypes({ customerId: id, year, month, startDate, endDate }),
  ]);

  return (
    <>
      <Title text="Customer Info" goBack={true} />
      <ViewCustomerModule customer={customer} />

      <CustomerAnalytics
        revenue={revenue}
        receipts={receipts}
        orderTypes={orderTypes}
      />
    </>
  );
};

export default UserPage;
