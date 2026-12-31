"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { createPaymentColumns } from "@/components/columns/payments-columns";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import SupplierDatesFilter, { useAppliedSupplierDates } from "@/components/common/supplier-dates-filters";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { dateFormatter } from "@/lib/dateFormatter";
import { supplierTransactionFilters } from "@/queries/filters";
import { supplyPaymentListOptions, useDeleteSupplyPayment } from "@/queries/supply-payments";
import { ISupplier } from "@/types/supplier";
import { ISupplyPayment } from "@/types/supply-payments";

export interface PaymentsModuleProps {
  canModify?: boolean;
}

const PaymentsModule: FC<PaymentsModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const applied = useAppliedSupplierDates();
  const query = useQuery(supplyPaymentListOptions(supplierTransactionFilters(searchParams)));
  const { mutateAsync: deletePayment } = useDeleteSupplyPayment();
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<ISupplyPayment | null>(null);
  const [deleting, setDeleting] = useState<ISupplyPayment | null>(null);
  const columns = useMemo(
    () => createPaymentColumns({ view: setViewing, delete: canModify ? setDeleting : undefined }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar
        search="invoice"
        applied={applied}
        filterForm={(close) => <SupplierDatesFilter onDone={close} />}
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
          title={`Supplier payment #${viewing.invoiceNb}`}
          fields={[
            { label: "Supplier", value: (viewing.supplier as ISupplier | null)?.name },
            { label: "Invoice #", value: viewing.invoiceNb },
            { label: "Date", value: dateFormatter(viewing.date.toString()) },
            { label: "Weight", value: viewing.weight?.toFixed(2) },
            { label: "Karat", value: viewing.karat },
            { label: "Cash", value: viewing.cash?.toFixed(2) },
            { label: "Currency", value: viewing.currency },
            { label: "Description", value: viewing.description },
          ]}
          onDelete={canModify ? () => setDeleting(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
      {deleting && (
        <ConfirmDeleteDialog
          title="Delete this payment?"
          description={`Payment #${deleting.invoiceNb} of ${dateFormatter(deleting.date.toString())}. The supplier's totals change too. This can't be undone.`}
          onConfirm={async () => {
            await deletePayment(deleting._id!);
            toast.success("Payment deleted successfully!");
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default PaymentsModule;
