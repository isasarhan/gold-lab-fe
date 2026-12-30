"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createSalaryPaymentColumns } from "@/components/columns/salary-payments-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { salaryFilters } from "@/queries/filters";
import { salaryPaymentsOptions } from "@/queries/salaries";
import { ISalaryPayment } from "@/types/salary-payment";
import DeletePaymentDialog from "./components/delete-payment-dialog";
import EditPaymentDialog from "./components/edit-payment-dialog";
import PaymentsFilter from "./components/payments-filter";

export interface SalaryPaymentsModuleProps {
  canModify?: boolean;
}

const SalaryPaymentsModule: FC<SalaryPaymentsModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(salaryPaymentsOptions(salaryFilters(searchParams)));
  // Kept here and not in the rows: a refresh can move another payment into the row of an open dialog.
  const [editing, setEditing] = useState<ISalaryPayment | null>(null);
  const [deleting, setDeleting] = useState<ISalaryPayment | null>(null);
  const columns = useMemo(
    () => createSalaryPaymentColumns(canModify ? { onEdit: setEditing, onDelete: setDeleting } : undefined),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      {/* The key makes the form follow the URL, e.g. when going back. */}
      <PaymentsFilter key={searchParams.toString()} />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} toolbar />}>
        {(payments) => (
          <Table
            data={payments.data}
            columns={columns}
            page={payments.page}
            pages={payments.pages}
            total={payments.total}
            isUpdating={query.isPlaceholderData}
          />
        )}
      </QueryContent>
      {editing && <EditPaymentDialog payment={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeletePaymentDialog payment={deleting} onClose={() => setDeleting(null)} />}
    </div>
  );
};

export default SalaryPaymentsModule;
