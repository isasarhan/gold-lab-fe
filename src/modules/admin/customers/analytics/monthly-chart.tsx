"use client";

import React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatUsd } from "@/lib/currency";
import { CHART_SIZE } from "../view/skeleton";

const FORMATS = {
  gold: { value: (amount: number) => `${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })} g`, axis: "g" },
  cash: { value: formatUsd, axis: "$" },
};

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

export interface MonthlySeries<K extends string> {
  key: K;
  label: string;
  color: string;
}

export interface MonthlyChartProps<K extends string> {
  title: string;
  description?: string;
  unit: keyof typeof FORMATS;
  data: ({ month: string } & Record<K, number>)[];
  /** More than one is stacked, with a legend. */
  series: MonthlySeries<K>[];
}

/** One amount per month, in one unit: grams and dollars never share a chart. */
const MonthlyChart = <K extends string>({ title, description, unit, data, series }: MonthlyChartProps<K>) => {
  const { value: format, axis } = FORMATS[unit];
  const config: ChartConfig = Object.fromEntries(series.map(({ key, label, color }) => [key, { label, color }]));
  const totals = series.map(({ key }) => data.reduce((sum, point) => sum + point[key], 0));

  return (
    <section className="min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-sm">
          <span className="text-muted-foreground">Year total: </span>
          <span className="font-semibold">{format(totals.reduce((sum, total) => sum + total, 0))}</span>
        </span>
        {description && <p className="text-muted-foreground w-full text-sm">{description}</p>}
      </div>
      <ChartContainer config={config} className={`${CHART_SIZE} w-full`}>
        <BarChart accessibilityLayer data={data} margin={{ top: 28 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(month: string) => month.slice(0, 3)} />
          <YAxis
            width={48}
            tickLine={false}
            axisLine={false}
            tickFormatter={(amount: number) => compact.format(amount)}
            label={{ value: axis, position: "top", offset: 14 }}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => payload[0]?.payload.month}
                formatter={(amount, key, item) => (
                  <>
                    <span className="size-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{config[key]?.label}</span>
                    <span className="ms-auto font-medium tabular-nums">{format(Number(amount))}</span>
                  </>
                )}
              />
            }
          />
          {series.map(({ key }) => (
            <Bar
              key={key}
              dataKey={key}
              name={key}
              stackId="month"
              maxBarSize={24}
              fill={`var(--color-${key})`}
              // The card shows between stacked parts, so neighbours never touch.
              stroke={series.length > 1 ? "var(--card)" : undefined}
              radius={series.length > 1 ? 0 : [4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ChartContainer>
      {series.length > 1 && (
        <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm">
          {series.map(({ key, label, color }, index) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[2px]" style={{ backgroundColor: color }} />
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{format(totals[index])}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default MonthlyChart;
