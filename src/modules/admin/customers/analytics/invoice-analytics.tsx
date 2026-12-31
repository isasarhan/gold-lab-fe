"use client";

import React, { FC } from "react";

import { ICustomerRevenuePoint } from "@/types/analytics";
import MonthlyChart from "./monthly-chart";

export interface CustomerInvoiceAnalyticsProps {
  chartData: ICustomerRevenuePoint[];
}

const CustomerInvoiceAnalytics: FC<CustomerInvoiceAnalyticsProps> = ({ chartData }) => (
  <div className="grid gap-8 lg:grid-cols-2">
    <MonthlyChart
      title="Gold taken"
      description="Converted to 24K (995)"
      unit="gold"
      data={chartData}
      series={[{ key: "totalWeight", label: "Gold", color: "var(--chart-1)" }]}
    />
    <MonthlyChart
      title="Cash charged"
      description="Fees on the invoices, not money received"
      unit="cash"
      data={chartData}
      series={[{ key: "totalCash", label: "Cash", color: "var(--series-3)" }]}
    />
  </div>
);

export default CustomerInvoiceAnalytics;
