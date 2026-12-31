"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { createSupplyColumns } from "@/components/columns/supplies-columns";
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
import { supplyListOptions, useDeleteSupply } from "@/queries/supplies";
import { ISupplier } from "@/types/supplier";
import { ISupply } from "@/types/supply";

export interface SuppliesModuleProps {
  canModify?: boolean;
}

const SuppliesModule: FC<SuppliesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const applied = useAppliedSupplierDates();
  const query = useQuery(supplyListOptions(supplierTransactionFilters(searchParams)));
  const { mutateAsync: deleteSupply } = useDeleteSupply();
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<ISupply | null>(null);
  const [deleting, setDeleting] = useState<ISupply | null>(null);
  const columns = useMemo(
    () => createSupplyColumns({ view: setViewing, delete: canModify ? setDeleting : undefined }),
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
          title={`Supply #${viewing.invoiceNb}`}
          fields={[
            { label: "Supplier", value: (viewing.supplier as ISupplier | null)?.name },
            { label: "Invoice #", value: viewing.invoiceNb },
            { label: "Date", value: dateFormatter(viewing.date.toString()) },
            { label: "Weight", value: viewing.weight?.toFixed(2) },
            { label: "Karat", value: viewing.karat },
            { label: "Per Gram", value: viewing.perGram?.toFixed(2) },
            { label: "Type", value: viewing.type },
            { label: "Description", value: viewing.description },
          ]}
          onDelete={canModify ? () => setDeleting(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
      {deleting && (
        <ConfirmDeleteDialog
          title="Delete this supply?"
          description={`Supply #${deleting.invoiceNb} of ${dateFormatter(deleting.date.toString())}. The supplier's totals change too. This can't be undone.`}
          onConfirm={async () => {
            await deleteSupply(deleting._id!);
            toast.success("Supply deleted successfully!");
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default SuppliesModule;
