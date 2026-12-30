"use client";
import Table from "@/components/common/table";
import { createInvoiceColumns } from "@/components/columns/invoices-columns";
import { IInvoice } from "@/types/invoice";
import React, { FC, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import CustomerDatesfilter from "@/components/common/customer-dates-filters";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useCustomerSelect } from "@/queries/customers";
import { invoiceListOptions, useDeleteInvoice } from "@/queries/invoices";

export interface InvoicesModuleProps {
  canModify?: boolean;
}

const InvoicesModule: FC<InvoicesModuleProps> = ({ canModify = false }) => {
  const getErrorMessage = useErrorMessage();
  const { searchParams } = useUrlFilters(true);
  const { customers, emptyText } = useCustomerSelect();
  const { mutateAsync: deleteInvoice } = useDeleteInvoice();

  const filter = (name: string) => searchParams.get(name) ?? undefined;
  const customer = filter("customer");
  const query = useQuery(
    invoiceListOptions({
      searchTerm: filter("query"),
      customer,
      startDate: filter("startDate"),
      endDate: filter("endDate"),
      page: filter("page"),
    }),
  );

  const handleDelete = async (item: IInvoice) => {
    try {
      await deleteInvoice(item?._id);
      toast.success("invoice removed successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const columns = useMemo(() => createInvoiceColumns(handleDelete, canModify), [canModify]);

  return (
    <div className="flex flex-col gap-3 pb-7">
      <CustomerDatesfilter customers={customers} emptyText={emptyText} shallow />
      <QueryContent
        query={query}
        // The API only lists invoices once a customer is chosen, so there's no total bar before that.
        skeleton={<TableSkeleton columns={columns.length} toolbar={!!customer} />}
      >
        {(invoices) => (
          <Table
            data={invoices.data}
            columns={columns}
            page={invoices.page}
            pages={invoices.pages}
            total={invoices.total}
            isUpdating={query.isPlaceholderData}
            shallow
          />
        )}
      </QueryContent>
    </div>
  );
};

export default InvoicesModule;
