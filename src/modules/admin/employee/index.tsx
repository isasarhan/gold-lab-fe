"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createEmployeeColumns } from "@/components/columns/employees-columns";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { employeeListOptions } from "@/queries/employees";
import { listFilters } from "@/queries/filters";
import { IEmployee } from "@/types/employee";

export interface EmployeesModuleProps {
  canModify?: boolean;
}

const editUrl = (employee: IEmployee) => `/admin/employees/${employee._id}/edit`;

const EmployeesModule: FC<EmployeesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(employeeListOptions(listFilters(searchParams)));
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<IEmployee | null>(null);
  const columns = useMemo(
    () => createEmployeeColumns({ view: setViewing, edit: canModify ? { href: editUrl } : undefined }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar search="person" />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} pagination />}>
        {(list) => (
          <Table
            data={list.data}
            columns={columns}
            page={list.page}
            pages={list.pages}
            total={list.total}
            isUpdating={query.isPlaceholderData}
            onRowClick={setViewing}
          />
        )}
      </QueryContent>
      {viewing && (
        <RecordDetailsDialog
          title={viewing.name}
          fields={[
            { label: "Position", value: viewing.position },
            { label: "Phone", value: viewing.phone },
            { label: "Email", value: viewing.email },
            { label: "Salary", value: viewing.salary },
          ]}
          edit={canModify ? editUrl(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
};

export default EmployeesModule;
