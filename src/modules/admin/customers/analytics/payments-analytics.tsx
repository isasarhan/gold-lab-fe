"use client";

import React, { FC } from "react";

import { ICustomerReceiptsPoint } from "@/types/analytics";
import MonthlyChart, { MonthlySeries } from "./monthly-chart";

type KaratKey = Exclude<keyof ICustomerReceiptsPoint, "month" | "totalCash" | "totalGold">;

const KARATS: MonthlySeries<KaratKey>[] = [
  { key: "totalWeight18k", label: "18K (740, 750)", color: "var(--series-1)" },
  { key: "totalWeight21k", label: "21K (860, 865, 875)", color: "var(--series-2)" },
  { key: "totalWeight995", label: "995", color: "var(--series-3)" },
  { key: "totalWeight999", label: "999.9", color: "var(--series-4)" },
  { key: "totalWeightOther", label: "Other", color: "var(--series-5)" },
];

export interface CustomerReceiptsAnalyticsProps {
  chartData: ICustomerReceiptsPoint[];
}

const CustomerReceiptsAnalytics: FC<CustomerReceiptsAnalyticsProps> = ({ chartData }) => (
  <div className="grid gap-8 lg:grid-cols-2">
    <MonthlyChart
      title="Gold paid"
      description="Converted to 24K (995)"
      unit="gold"
      data={chartData}
      series={[{ key: "totalGold", label: "Gold", color: "var(--chart-1)" }]}
    />
    <MonthlyChart
      title="Cash paid"
      description="Money received"
      unit="cash"
      data={chartData}
      series={[{ key: "totalCash", label: "Cash", color: "var(--series-3)" }]}
    />
    <div className="lg:col-span-2">
      <MonthlyChart title="Gold paid by karat" description="Actual weight, not converted" unit="gold" data={chartData} series={KARATS} />
    </div>
  </div>
);

export default CustomerReceiptsAnalytics;
