"use client";

import React, { FC, ReactNode, useState } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import QueryContent from "@/components/common/query-content";
import ChartSkeleton from "@/components/common/skeletons/chart-skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { cn } from "@/lib/utils";
import {
  customerOrderTypesOptions,
  customerReceiptsOptions,
  customerRevenueOptions,
} from "@/queries/analytics";
import { analyticsFilters } from "@/queries/filters";
import { CHART_SIZE } from "../view/skeleton";
import CustomerAnalyticsFilter from "./filters";
import CustomerInvoiceAnalytics from "./invoice-analytics";
import CustomerReceiptsAnalytics from "./payments-analytics";
import OrderTypesAnalytics from "./order-types-analytics";

interface ChartProps<T> {
  query: UseQueryResult<T, Error>;
  skeletonClassName?: string;
  children: (data: T) => ReactNode;
}

/** A chart that dims while the next period loads. */
const Chart = <T,>({ query, skeletonClassName, children }: ChartProps<T>) => (
  <div
    aria-busy={query.isPlaceholderData}
    className={cn("transition-opacity motion-reduce:transition-none", query.isPlaceholderData && "opacity-60")}
  >
    <QueryContent query={query} skeleton={<ChartSkeleton className={skeletonClassName} />}>
      {children}
    </QueryContent>
  </div>
);

export interface CustomerAnalyticsSectionProps {
  customerId: string;
}

const CustomerAnalytics: FC<CustomerAnalyticsSectionProps> = ({ customerId }) => {
  const { searchParams } = useUrlFilters();
  const filters = analyticsFilters(searchParams);
  const [tab, setTab] = useState("invoices");
  const revenue = useQuery(customerRevenueOptions(customerId, filters.year));
  const receipts = useQuery(customerReceiptsOptions(customerId, filters.year));
  const orderTypes = useQuery(customerOrderTypesOptions(customerId, filters));

  return (
    <Card className="mt-4">
      <CardContent>
        {/* The key makes the form follow the URL, e.g. when going back. */}
        <CustomerAnalyticsFilter key={searchParams.toString()} yearOnly={tab !== "order-types"} className="mb-4" />
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="receipts">Receipts</TabsTrigger>
            <TabsTrigger value="order-types">Order Types</TabsTrigger>
          </TabsList>
          <TabsContent value="invoices">
            <Chart query={revenue} skeletonClassName={CHART_SIZE}>{(data) => <CustomerInvoiceAnalytics chartData={data} />}</Chart>
          </TabsContent>
          <TabsContent value="receipts">
            <Chart query={receipts} skeletonClassName={CHART_SIZE}>{(data) => <CustomerReceiptsAnalytics chartData={data} />}</Chart>
          </TabsContent>
          <TabsContent value="order-types">
            <Chart query={orderTypes} skeletonClassName="aspect-auto h-[464px]">
              {(data) => <OrderTypesAnalytics data={data} />}
            </Chart>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default CustomerAnalytics;
