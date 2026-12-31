"use client";
import { IReport } from "@/types/daily-workflow";
import React, { FC } from "react";
import ItemsTable from "@/components/common/items-table";
import { reportItemColumns } from "@/components/columns/report-items-columns";

export interface ReportTableProps {
  reports: IReport[];
  onEdit(value: IReport, id: number): void;
  onDelete(id: number, value?: IReport): void;
}

const ReportTable: FC<ReportTableProps> = ({ reports, ...actions }) => (
  <ItemsTable items={reports} columns={reportItemColumns} itemName="report line" {...actions} />
);

export default ReportTable;
