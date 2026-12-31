"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createSalaryPaymentColumns } from "@/components/columns/salary-payments-columns";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { dateFormatter } from "@/lib/dateFormatter";
import { fromDay } from "@/lib/dates";
import { salaryFilters } from "@/queries/filters";
import { salaryPaymentsOptions } from "@/queries/salaries";
import { ISalaryPayment } from "@/types/salary-payment";
import DeletePaymentDialog from "./components/delete-payment-dialog";
import EditPaymentDialog from "./components/edit-payment-dialog";
import PaymentsFilter, { useAppliedSalaryFilters } from "./components/payments-filter";

export interface SalaryPaymentsModuleProps {
  canModify?: boolean;
}

const SalaryPaymentsModule: FC<SalaryPaymentsModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const applied = useAppliedSalaryFilters();
  const query = useQuery(salaryPaymentsOptions(salaryFilters(searchParams)));
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<ISalaryPayment | null>(null);
  const [editing, setEditing] = useState<ISalaryPayment | null>(null);
  const [deleting, setDeleting] = useState<ISalaryPayment | null>(null);
  const columns = useMemo(
    () =>
      createSalaryPaymentColumns({
        view: setViewing,
        edit: canModify ? setEditing : undefined,
        delete: canModify ? setDeleting : undefined,
      }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar
        search="salary"
        applied={applied}
        filterForm={(close) => <PaymentsFilter onDone={close} />}
      />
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
          title={`Payment to ${viewing.employee.name}`}
          fields={[
            { label: "Date", value: dateFormatter(fromDay(viewing.date).toString()) },
            { label: "Type", value: <span className="capitalize">{viewing.type}</span> },
            { label: "Amount", value: `$${viewing.amount}` },
            { label: "Salary", value: `$${viewing.employee.salary}` },
            { label: "Description", value: viewing.description },
          ]}
          edit={canModify ? () => setEditing(viewing) : undefined}
          onDelete={canModify ? () => setDeleting(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
      {editing && <EditPaymentDialog payment={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeletePaymentDialog payment={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default SalaryPaymentsModule;
