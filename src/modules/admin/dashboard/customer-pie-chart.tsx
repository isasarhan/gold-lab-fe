"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Pie, PieChart } from "recharts"
import { useQuery } from "@tanstack/react-query"

import QueryContent from "@/components/common/query-content"
import ChartSkeleton from "@/components/common/skeletons/chart-skeleton"
import { customerTypesOptions } from "@/queries/customers"

import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"



const chartConfig = {
    individual: {
        label: "Individual",
        color: "#4CAF50",
    },
    wholesaler: {
        label: "Wholesaler",
        color: "#2196F3",
    },
    retailer: {
        label: "Retailer",
        color: "#FF9800",
    },
    distributor: {
        label: "Distributor",
        color: "#9C27B0",
    },
    reseller: {
        label: "Reseller",
        color: "#E91E63",
    },
    corporate: {
        label: "Corporate",
        color: "#3F51B5",
    },
    government: {
        label: "Government",
        color: "#F44336",
    },
    none: {
        label: "No type",
        color: "#9E9E9E",
    },
} satisfies ChartConfig

export interface CustomerPieChartProps {
    customersAnalytics: { _id: string | null, count: number }[]
}
const CustomerTypesPie: React.FC<CustomerPieChartProps> = ({ customersAnalytics }) => {

    const chartData = customersAnalytics.map(({ _id, count }) => {
        const type = _id && _id in chartConfig ? (_id as keyof typeof chartConfig) : "none"
        return { type, count, label: chartConfig[type].label, fill: chartConfig[type].color }
    })

    const totalVisitors = React.useMemo(() => {
        return customersAnalytics.reduce((acc, curr) => acc + curr.count, 0)
    }, [customersAnalytics])

    return (
        <>
        <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[250px]"
        >
            <PieChart>
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                    data={chartData}
                    dataKey="count"
                    nameKey="type"
                    innerRadius={60}
                    strokeWidth={5}
                >
                    <Label
                        content={({ viewBox }) => {
                            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                return (
                                    <text
                                        x={viewBox.cx}
                                        y={viewBox.cy}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                    >
                                        <tspan
                                            x={viewBox.cx}
                                            y={viewBox.cy}
                                            className="fill-foreground text-3xl font-bold"
                                        >
                                            {totalVisitors.toLocaleString()}
                                        </tspan>
                                        <tspan
                                            x={viewBox.cx}
                                            y={(viewBox.cy || 0) + 24}
                                            className="fill-muted-foreground"
                                        >
                                            Customers
                                        </tspan>
                                    </text>
                                )
                            }
                        }}
                    />
                </Pie>
            </PieChart>
        </ChartContainer>
        <ul className="mx-auto mt-2 w-fit space-y-1 text-sm">
            {chartData.map(({ type, label, count, fill }) => (
                <li key={type} className="flex items-center gap-2">
                    <span className="size-2.5 rounded-[2px]" style={{ backgroundColor: fill }} />
                    <span className="text-muted-foreground">{label}</span>
                    <span className="ms-auto ps-4 font-medium tabular-nums">{count}</span>
                </li>
            ))}
        </ul>
        </>
    )
}

const CustomerPieChart = () => {
    const query = useQuery(customerTypesOptions())

    return (
        <Card className="flex flex-col">
            <CardHeader className="items-center pb-0">
                <CardTitle className="text-center">Customer Types</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 pb-0">
                <QueryContent query={query} skeleton={<ChartSkeleton shape="pie" />}>
                    {(types) => <CustomerTypesPie customersAnalytics={types} />}
                </QueryContent>
            </CardContent>
        </Card>
    )
}

export default CustomerPieChart;
