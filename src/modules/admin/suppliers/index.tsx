"use client";
import { ISupplier } from "@/types/supplier";
import Table from "@/components/common/table";
import { createSupplierColumns } from "@/components/columns/suppliers-columns";
import React, { FC, useMemo } from "react";

export interface SuppliersModuleProps {
  suppliers: ISupplier[];
  canModify?: boolean;
}

const SuppliersModule: FC<SuppliersModuleProps> = ({ suppliers, canModify = false }) => {
  const columns = useMemo(() => createSupplierColumns(canModify), [canModify]);

  return (
    <div className="flex flex-col gap-3 pb-7">
      <Table data={suppliers} columns={columns} />
    </div>
  );
};

export default SuppliersModule;
