"use client";
import { IِAddReceipt } from "@/types/receipts";
import React, { FC } from "react";
import ItemsTable from "@/components/common/items-table";
import { receiptItemColumns } from "@/components/columns/receipt-items-columns";

export interface ReceiptTableProps {
  receipts: IِAddReceipt[];
  onEdit(value: IِAddReceipt, id: number): void;
  onDelete(id: number, value?: IِAddReceipt): void;
}

const ReceiptTable: FC<ReceiptTableProps> = ({ receipts, ...actions }) => (
  <ItemsTable items={receipts} columns={receiptItemColumns} itemName="receipt line" {...actions} />
);

export default ReceiptTable;
