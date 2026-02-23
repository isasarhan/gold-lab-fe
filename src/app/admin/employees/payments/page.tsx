import Title from "@/components/common/title";
import EmployeePaymentsModule from "@/modules/admin/salary-payments";
import { getAllSalaryPayments } from "@/network/external/salary-payment";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface EmployeePaymentsPageProps {
  searchParams: Promise<{ year: string; month: string }>;
}

const fetchReport = async (
  year: string = new Date().getFullYear().toString(),
  month: string = new Date().getMonth().toString(),
) => {
  return await getAllSalaryPayments(year, month);
};

const EmployeePaymentsPage: FC<EmployeePaymentsPageProps> = async ({
  searchParams,
}) => {
  const { year, month } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'salary-payment');

  const report = await fetchReport(year, month);

  return (
    <>
      <Title
        text="Salary Payments"
        buttonText={canAdd ? "Add Payment" : undefined}
        url={canAdd ? "/admin/employees/payments/add" : undefined}
      />
      <EmployeePaymentsModule reports={report} canModify={canAdd} />
    </>
  );
};

export default EmployeePaymentsPage;
