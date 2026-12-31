"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createSupplierColumns } from "@/components/columns/suppliers-columns";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { matchesSearch } from "@/lib/utils";
import { supplierListOptions } from "@/queries/suppliers";
import { ISupplier } from "@/types/supplier";

export interface SuppliersModuleProps {
  canModify?: boolean;
}

const editUrl = (supplier: ISupplier) => `/admin/suppliers/${supplier._id}/edit`;

const SuppliersModule: FC<SuppliersModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(supplierListOptions());
  const search = searchParams.get("query");
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<ISupplier | null>(null);
  const columns = useMemo(
    () => createSupplierColumns({ view: setViewing, edit: canModify ? { href: editUrl } : undefined }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar search="supplier" />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} />}>
        {(list) => (
          <Table data={list.filter(({ name, phone }) => matchesSearch(search, name, phone))} columns={columns} isUpdating={query.isPlaceholderData} onRowClick={setViewing} />
        )}
      </QueryContent>
      {viewing && (
        <RecordDetailsDialog
          title={viewing.name}
          fields={[
            { label: "Phone", value: viewing.phone },
            { label: "Gold", value: viewing.weight?.toFixed(2) },
            { label: "Cash", value: viewing.cash?.toFixed(2) },
            { label: "Silver", value: viewing.silver },
            { label: "Description", value: viewing.description },
          ]}
          edit={canModify ? editUrl(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
};

export default SuppliersModule;
