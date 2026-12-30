"use client";
import Table from "@/components/common/table";
import { createSupplierColumns } from "@/components/columns/suppliers-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { supplierListOptions } from "@/queries/suppliers";
import { useQuery } from "@tanstack/react-query";
import React, { FC, useMemo } from "react";

export interface SuppliersModuleProps {
  canModify?: boolean;
}

const SuppliersModule: FC<SuppliersModuleProps> = ({ canModify = false }) => {
  const query = useQuery(supplierListOptions());
  const columns = useMemo(() => createSupplierColumns(canModify), [canModify]);

  return (
    <div className="flex flex-col gap-3 pb-7">
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} />}>
        {(suppliers) => <Table data={suppliers} columns={columns} />}
      </QueryContent>
    </div>
  );
};

export default SuppliersModule;
