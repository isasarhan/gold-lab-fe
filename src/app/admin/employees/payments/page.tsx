import Title from "@/components/common/title";
import SalaryPaymentsModule from "@/modules/admin/salary-payments";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { employeeOptions, employeePickerOptions } from "@/queries/employees";
import { PageSearchParams, salaryFilters } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import { salaryPaymentsOptions } from "@/queries/salaries";
import React, { FC } from "react";

export interface EmployeePaymentsPageProps {
  searchParams: Promise<PageSearchParams>;
}

const EmployeePaymentsPage: FC<EmployeePaymentsPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const filters = salaryFilters(params);
  const canAdd = canWrite(role, 'salary-payment');

  return (
    <>
      <Title
        text="Salary Payments"
        buttonText={canAdd ? "Add Payment" : undefined}
        url={canAdd ? "/admin/employees/payments/add" : undefined}
      />
      <Prefetch
        queries={(http) => [
          employeePickerOptions("", http),
          ...(filters.employee ? [employeeOptions(filters.employee, http)] : []),
          ...(canRead(role, 'salary-payment') ? [salaryPaymentsOptions(filters, http)] : []),
        ]}
      >
        <SalaryPaymentsModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default EmployeePaymentsPage;
