"use client";
import { ISupplyPayment } from "@/types/supply-payments";
import React, { FC } from "react";
import ItemsTable from "@/components/common/items-table";
import { paymentItemColumns } from "@/components/columns/payment-items-columns";

export interface PaymentsTableProps {
  payments: ISupplyPayment[];
  onEdit(value: ISupplyPayment, id: number): void;
  onDelete(id: number, value?: ISupplyPayment): void;
}

const PaymentsTable: FC<PaymentsTableProps> = ({ payments, ...actions }) => (
  <ItemsTable items={payments} columns={paymentItemColumns} itemName="payment" {...actions} />
);

export default PaymentsTable;
