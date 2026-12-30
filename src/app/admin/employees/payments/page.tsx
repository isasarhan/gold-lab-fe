import Title from "@/components/common/title";
import EmployeePaymentsModule from "@/modules/admin/salary-payments";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { PageSearchParams, salaryFilters } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import { salaryReportsOptions } from "@/queries/salaries";
import React, { FC } from "react";

export interface EmployeePaymentsPageProps {
  searchParams: Promise<PageSearchParams>;
}

const EmployeePaymentsPage: FC<EmployeePaymentsPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'salary-payment');

  return (
    <>
      <Title
        text="Salary Payments"
        buttonText={canAdd ? "Add Payment" : undefined}
        url={canAdd ? "/admin/employees/payments/add" : undefined}
      />
      <Prefetch
        queries={(http) => (canRead(role, 'salary-payment') ? [salaryReportsOptions(salaryFilters(params), http)] : [])}
      >
        <EmployeePaymentsModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default EmployeePaymentsPage;
