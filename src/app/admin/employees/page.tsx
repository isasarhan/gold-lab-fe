import Title from "@/components/common/title";
import EmployeesModule from "@/modules/admin/employee";
import { getAllEmployees } from "@/network/external/employees";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface EmployeesPageProps {
  searchParams: Promise<{
    query: string;
    page: number;
  }>;
}

const EmployeesPage: FC<EmployeesPageProps> = async ({ searchParams }) => {
  const { query, page } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'employees');

  const data = await getAllEmployees({ searchTerm: query, page });
  return (
    <>
      <Title
        text="All Employees"
        buttonText={canAdd ? "Add Employee" : undefined}
        url={canAdd ? "/admin/employees/add" : undefined}
      />
      <EmployeesModule data={data} canModify={canAdd} />
    </>
  );
};

export default EmployeesPage;
