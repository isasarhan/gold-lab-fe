"use client";
import { SupplyValues } from "@/components/form/SupplyForm/validation";
import React, { FC } from "react";
import ItemsTable from "@/components/common/items-table";
import { supplyItemColumns } from "@/components/columns/supply-items-columns";

export interface SuppliesTableProps {
  supplies: SupplyValues[];
  onEdit(value: SupplyValues, id: number): void;
  onDelete(id: number, value?: SupplyValues): void;
}

const SuppliesTable: FC<SuppliesTableProps> = ({ supplies, ...actions }) => (
  <ItemsTable items={supplies} columns={supplyItemColumns} itemName="supply" {...actions} />
);

export default SuppliesTable;
