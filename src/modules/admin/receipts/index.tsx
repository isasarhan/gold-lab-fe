"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createReceiptColumns } from "@/components/columns/receipts-columns";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import CustomerDatesFilter, { useAppliedCustomerDates } from "@/components/common/customer-dates-filters";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { transactionFilters } from "@/queries/filters";
import { receiptListOptions, useDeleteReceipt } from "@/queries/receipts";
import { IِReceipt } from "@/types/receipts";

export interface ReceiptsModuleProps {
  canModify?: boolean;
}

const viewUrl = (receipt: IِReceipt) => `/admin/receipts/${receipt._id}`;

const ReceiptsModule: FC<ReceiptsModuleProps> = ({ canModify = false }) => {
  const router = useRouter();
  const { searchParams } = useUrlFilters();
  const applied = useAppliedCustomerDates();
  const query = useQuery(receiptListOptions(transactionFilters(searchParams)));
  const { mutateAsync: deleteReceipt } = useDeleteReceipt();
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [deleting, setDeleting] = useState<IِReceipt | null>(null);
  const columns = useMemo(
    () =>
      createReceiptColumns({
        view: { href: viewUrl },
        delete: canModify ? setDeleting : undefined,
      }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar
        search="invoice"
        applied={applied}
        filterForm={(close) => <CustomerDatesFilter onDone={close} />}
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
            onRowClick={(receipt) => router.push(viewUrl(receipt))}
          />
        )}
      </QueryContent>
      {deleting && (
        <ConfirmDeleteDialog
          title="Delete this receipt?"
          description={`Receipt #${deleting.invoiceNb}${deleting.customer?.name ? ` of ${deleting.customer.name}` : ""}. The customer's balance changes too. This can't be undone.`}
          onConfirm={async () => {
            await deleteReceipt(deleting._id!);
            toast.success("Receipt deleted successfully!");
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default ReceiptsModule;
