"use client";
import React, { FC, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createCustomerColumns } from "@/components/columns/customers-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { cn } from "@/lib/utils";
import { customerListOptions } from "@/queries/customers";
import { listFilters } from "@/queries/filters";
import { ICustomer } from "@/types/customer";

export interface CustomersModuleProps {
  className?: string;
  /** Rows per page; the API's default when omitted. */
  pageSize?: number;
  canModify?: boolean;
}

const viewUrl = (customer: ICustomer) => `/admin/customers/${customer._id}`;

const CustomersModule: FC<CustomersModuleProps> = ({ className, pageSize, canModify = false }) => {
  const router = useRouter();
  const { searchParams } = useUrlFilters();
  const query = useQuery(customerListOptions({ ...listFilters(searchParams), pageSize }));
  const columns = useMemo(
    () =>
      createCustomerColumns({
        view: { href: viewUrl },
        edit: canModify ? { href: (customer) => `${viewUrl(customer)}/edit` } : undefined,
      }),
    [canModify],
  );

  return (
    <div className={cn("flex flex-col gap-3 pb-7", className)}>
      <TableToolbar search="person" />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} rows={pageSize} pagination />}>
        {(list) => (
          <Table
            data={list.data}
            columns={columns}
            page={list.page}
            pages={list.pages}
            total={list.total}
            isUpdating={query.isPlaceholderData}
            onRowClick={(customer) => router.push(viewUrl(customer))}
          />
        )}
      </QueryContent>
    </div>
  );
};

export default CustomersModule;
