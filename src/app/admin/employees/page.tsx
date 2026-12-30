import Title from "@/components/common/title";
import EmployeesModule from "@/modules/admin/employee";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import { employeeListOptions } from "@/queries/employees";
import { listFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";

export interface EmployeesPageProps {
  searchParams: Promise<PageSearchParams>;
}

const EmployeesPage: FC<EmployeesPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const canAdd = canWrite(session?.user?.role, 'employees');

  return (
    <>
      <Title
        text="All Employees"
        buttonText={canAdd ? "Add Employee" : undefined}
        url={canAdd ? "/admin/employees/add" : undefined}
      />
      <Prefetch queries={(http) => [employeeListOptions(listFilters(params), http)]}>
        <EmployeesModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default EmployeesPage;
