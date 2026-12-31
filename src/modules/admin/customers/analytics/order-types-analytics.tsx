"use client";

import React, { FC, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { SlidersHorizontal } from "lucide-react";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ItemType } from "@/types/invoice";
import { ICustomerOrderTypePoint, OrderTypeMetric } from "@/types/analytics";

const chartConfig = {
  count: { label: "Orders", color: "var(--chart-1)" },
  totalQuantity: { label: "Quantity", color: "var(--chart-1)" },
  totalWeight: { label: "Weight (g)", color: "var(--chart-1)" },
  totalCash: { label: "Value", color: "var(--chart-1)" },
} satisfies ChartConfig;

const ALL_TYPES = Object.values(ItemType);

export interface OrderTypesAnalyticsProps {
  data: ICustomerOrderTypePoint[];
  metric?: OrderTypeMetric;
}

const OrderTypesAnalytics: FC<OrderTypesAnalyticsProps> = ({
  data,
  metric = "totalWeight",
}) => {
  const [hidden, setHidden] = useState<Set<string>>(new Set());

  const toggle = (type: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });

  const visibleData = useMemo(
    () =>
      data
        .filter((d) => !hidden.has(d.type))
        .sort((a, b) => b[metric] - a[metric]),
    [data, hidden, metric],
  );

  const hasData = visibleData.some((d) => d[metric] > 0);
  const shownCount = ALL_TYPES.length - hidden.size;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold">Order types</h3>
          <p className="text-muted-foreground text-sm">Actual weight in grams, not converted</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <SlidersHorizontal />
              Types ({shownCount}/{ALL_TYPES.length})
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-80 overflow-auto">
            <DropdownMenuLabel>Show order types</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {ALL_TYPES.map((type) => (
              <DropdownMenuCheckboxItem
                key={type}
                checked={!hidden.has(type)}
                onCheckedChange={() => toggle(type)}
                onSelect={(e) => e.preventDefault()}
                className="capitalize"
              >
                {type}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {hasData ? (
        <ChartContainer config={chartConfig} className="h-[420px] w-full">
          <BarChart
            accessibilityLayer
            layout="vertical"
            data={visibleData}
            margin={{ left: 12, right: 12 }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis type="number" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              type="category"
              dataKey="type"
              width={100}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value: string) =>
                value.charAt(0).toUpperCase() + value.slice(1)
              }
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent className="capitalize" />}
            />
            <Bar
              dataKey={metric}
              radius={4}
              fill={`var(--color-${metric})`}
            />
          </BarChart>
        </ChartContainer>
      ) : (
        <p className="text-muted-foreground py-16 text-center text-sm">
          No orders for this selection.
        </p>
      )}
    </div>
  );
};

export default OrderTypesAnalytics;
