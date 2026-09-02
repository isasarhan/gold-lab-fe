"use client";

import React, { FC } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ICustomerOrderTypePoint } from "@/types/analytics";
import CustomerAnalyticsFilter from "./filters";
import CustomerInvoiceAnalytics, {
  CustomerAnalyticsProps,
} from "./invoice-analytics";
import CustomerReceiptsAnalytics, {
  CustomerReceiptsAnalyticsProps,
} from "./payments-analytics";
import OrderTypesAnalytics from "./order-types-analytics";

export interface CustomerAnalyticsSectionProps {
  revenue: CustomerAnalyticsProps["chartData"];
  receipts: CustomerReceiptsAnalyticsProps["chartData"];
  orderTypes: ICustomerOrderTypePoint[];
}

const CustomerAnalytics: FC<CustomerAnalyticsSectionProps> = ({
  revenue,
  receipts,
  orderTypes,
}) => {
  return (
    <Card className="mt-4">
      <CardContent>
        <CustomerAnalyticsFilter className="mb-4" />
        <Tabs defaultValue="revenue">
          <TabsList>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="receipts">Receipts</TabsTrigger>
            <TabsTrigger value="order-types">Order Types</TabsTrigger>
          </TabsList>
          <TabsContent value="revenue">
            <CustomerInvoiceAnalytics chartData={revenue} />
          </TabsContent>
          <TabsContent value="receipts">
            <CustomerReceiptsAnalytics chartData={receipts} />
          </TabsContent>
          <TabsContent value="order-types">
            <OrderTypesAnalytics data={orderTypes} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default CustomerAnalytics;
