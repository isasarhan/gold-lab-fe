"use client";
import { IOrder } from "@/types/invoice";
import React, { FC } from "react";
import ItemsTable from "@/components/common/items-table";
import { orderItemColumns } from "@/components/columns/order-items-columns";

export interface OrderTableProps {
  orders: IOrder[];
  onEdit?(value: IOrder, id: number): void;
  onDelete?(id: number, value?: IOrder): void;
  deleteText?: string;
}

const OrderTable: FC<OrderTableProps> = ({ orders, ...actions }) => (
  <ItemsTable items={orders} columns={orderItemColumns} itemName="item" {...actions} />
);

export default OrderTable;
