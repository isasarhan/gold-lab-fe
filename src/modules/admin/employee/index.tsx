"use client";
import Table from "@/components/common/table";
import { createEmployeeColumns } from "@/components/columns/employees-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { employeeListOptions } from "@/queries/employees";
import { listFilters } from "@/queries/filters";
import { useQuery } from "@tanstack/react-query";
import React, { FC, useMemo } from "react";

export interface EmployeesModuleProps {
  canModify?: boolean;
}

const EmployeesModule: FC<EmployeesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(employeeListOptions(listFilters(searchParams)));
  const columns = useMemo(() => createEmployeeColumns(canModify), [canModify]);

  return (
    <div className="flex flex-col gap-3 pb-7">
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} toolbar />}>
        {(employees) => (
          <Table
            data={employees.data}
            columns={columns}
            page={employees.page}
            pages={employees.pages}
            total={employees.total}
            isUpdating={query.isPlaceholderData}
          />
        )}
      </QueryContent>
    </div>
  );
};

export default EmployeesModule;
