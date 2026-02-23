"use client";
import { IEmployee } from "@/types/employee";
import Table from "@/components/common/table";
import { createEmployeeColumns } from "@/components/columns/employees-columns";
import React, { FC, useMemo } from "react";

export interface EmployeesModuleProps {
  data: {
    data: IEmployee[];
    total: number;
    page: number;
    pages: number;
  };
  canModify?: boolean;
}

const EmployeesModule: FC<EmployeesModuleProps> = ({ data, canModify = false }) => {
  const columns = useMemo(() => createEmployeeColumns(canModify), [canModify]);

  return (
    <div className="flex flex-col gap-3 pb-7">
      <Table data={data.data} columns={columns} page={data.page} pages={data.pages} total={data.total} />
    </div>
  );
};

export default EmployeesModule;
