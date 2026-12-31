"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createInvoiceColumns } from "@/components/columns/invoices-columns";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import CustomerDatesFilter, { useAppliedCustomerDates } from "@/components/common/customer-dates-filters";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { transactionFilters } from "@/queries/filters";
import { invoiceListOptions, useDeleteInvoice } from "@/queries/invoices";
import { IInvoice } from "@/types/invoice";

export interface InvoicesModuleProps {
  canModify?: boolean;
}

const viewUrl = (invoice: IInvoice) => `/admin/invoices/${invoice._id}`;

const InvoicesModule: FC<InvoicesModuleProps> = ({ canModify = false }) => {
  const router = useRouter();
  const { searchParams } = useUrlFilters();
  const applied = useAppliedCustomerDates();
  const query = useQuery(invoiceListOptions(transactionFilters(searchParams)));
  const { mutateAsync: deleteInvoice } = useDeleteInvoice();
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [deleting, setDeleting] = useState<IInvoice | null>(null);
  const columns = useMemo(
    () =>
      createInvoiceColumns({
        view: { href: viewUrl },
        edit: canModify ? { href: (invoice) => `${viewUrl(invoice)}/edit` } : undefined,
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
            onRowClick={(invoice) => router.push(viewUrl(invoice))}
          />
        )}
      </QueryContent>
      {deleting && (
        <ConfirmDeleteDialog
          title="Delete this invoice?"
          description={`Invoice #${deleting.invoiceNb}${deleting.customer?.name ? ` of ${deleting.customer.name}` : ""}. The customer's balance changes too. This can't be undone.`}
          onConfirm={async () => {
            await deleteInvoice(deleting._id!);
            toast.success("Invoice deleted successfully!");
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default InvoicesModule;
