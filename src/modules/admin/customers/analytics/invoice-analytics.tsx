"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"
import React, { FC } from 'react';
import { ICustomerRevenuePoint } from "@/types/analytics"
import { cn } from "@/lib/utils"

const chartConfig = {
    totalWeight: {
        label: "Weight",
        color: "hsl(var(--chart-1))",
    },
    totalCash: {
        label: "Cash",
        color: "hsl(var(--chart-2))",
    },
} satisfies ChartConfig

export interface CustomerAnalyticsProps {
    chartData: ICustomerRevenuePoint[];
    className?: string
}
const CustomerInvoiceAnalytics: FC<CustomerAnalyticsProps> = ({ chartData, className }) => {

    return (
        <ChartContainer config={chartConfig} className={cn("h-[300] md:h-[400] lg:h-[450] w-full", className)}>
            <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dashed" />}
                />
                <Bar dataKey="totalWeight" fill="#FFD700" radius={4} />
                <Bar dataKey="totalCash" fill="#85BB65" radius={4} />
            </BarChart>
        </ChartContainer>
    )
}
export default CustomerInvoiceAnalytics;
