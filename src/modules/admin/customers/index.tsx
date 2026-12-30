"use client";
import Table from "@/components/common/table";
import { createCustomerColumns } from "@/components/columns/customers-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { cn } from "@/lib/utils";
import { customerListOptions } from "@/queries/customers";
import { customerFilters } from "@/queries/filters";
import { useQuery } from "@tanstack/react-query";
import React, { FC, useMemo } from "react";

export interface CustomersModuleProps {
  className?: string;
  canModify?: boolean;
  /** Rows per page; the API's default when omitted. */
  pageSize?: number;
}

const CustomersModule: FC<CustomersModuleProps> = ({ className, canModify = false, pageSize }) => {
  const { searchParams } = useUrlFilters(true);
  const query = useQuery(customerListOptions({ ...customerFilters(searchParams), pageSize }));
  const columns = useMemo(() => createCustomerColumns(canModify), [canModify]);

  return (
    <div className={cn("flex flex-col gap-3 pb-7", className)}>
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} rows={pageSize} toolbar />}>
        {(customers) => (
          <Table
            data={customers.data}
            columns={columns}
            page={customers.page}
            pages={customers.pages}
            total={customers.total}
            isUpdating={query.isPlaceholderData}
            shallow
          />
        )}
      </QueryContent>
    </div>
  );
};

export default CustomersModule;
