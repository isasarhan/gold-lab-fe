"use client"

import { useQuery } from "@tanstack/react-query"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import QueryContent from "@/components/common/query-content"
import ChartSkeleton from "@/components/common/skeletons/chart-skeleton"
import { Card, CardContent } from "@/components/ui/card"
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUrlFilters } from "@/hooks/use-url-filters"
import { cn } from "@/lib/utils"
import { attendanceOptions } from "@/queries/attendances"
import { attendanceFilters } from "@/queries/filters"
import { IAttendancePoint } from "@/types/employee"
import AttendenceFilters from "./components/attendence-filter"
import { CHART_SIZE } from "./skeleton"

const chartConfig = {
    arrival: {
        label: "Arrival",
        color: "var(--chart-1)",
    },
    departure: {
        label: "Departure",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig

const TIMES = ["arrival", "departure"] as const

const AttendanceChart = ({ data, time }: { data: IAttendancePoint[]; time: (typeof TIMES)[number] }) => (
    <ChartContainer config={chartConfig} className={cn(CHART_SIZE, "w-full")}>
        <AreaChart accessibilityLayer data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Area
                dataKey={time}
                type="natural"
                fill={chartConfig[time].color}
                stroke={chartConfig[time].color}
                fillOpacity={0.4}
            />
        </AreaChart>
    </ChartContainer>
)

const AttendenceModule = () => {
    const { searchParams } = useUrlFilters()
    const filters = attendanceFilters(searchParams)
    const query = useQuery(attendanceOptions(filters))

    return (
        <Card>
            <CardContent className="w-full">
                <div className="mb-3">
                    {/* The key makes the form follow the URL, e.g. when going back. */}
                    <AttendenceFilters key={searchParams.toString()} />
                </div>
                <Tabs defaultValue="arrival">
                    <TabsList>
                        <TabsTrigger value="arrival" className="p-2">Arrival</TabsTrigger>
                        <TabsTrigger value="departure">Departure</TabsTrigger>
                    </TabsList>
                    {TIMES.map((time) => (
                        <TabsContent key={time} value={time}>
                            <QueryContent query={query} skeleton={<ChartSkeleton className={CHART_SIZE} />}>
                                {(attendances) =>
                                    attendances.length > 0 ? (
                                        <div
                                            aria-busy={query.isPlaceholderData}
                                            className={cn(query.isPlaceholderData && "opacity-60")}
                                        >
                                            <AttendanceChart data={attendances} time={time} />
                                        </div>
                                    ) : (
                                        <p className={cn(CHART_SIZE, "flex items-center justify-center text-sm text-muted-foreground")}>
                                            {filters.employee ? "No attendance for this month." : "Choose an employee to see their attendance."}
                                        </p>
                                    )
                                }
                            </QueryContent>
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    )
}

export default AttendenceModule;
