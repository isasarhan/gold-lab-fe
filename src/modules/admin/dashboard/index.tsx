"use client";
import CustomerPieChart from "./customer-pie-chart";
import CustomersModule from "../customers";
import MarketTotals from "@/components/common/market-totals";

import { DASHBOARD_PAGE_SIZE } from "./page-size";

const AdminDashboardModule = () => {
  return (
    <div className="flex flex-col gap-5">
      <MarketTotals />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 relative items-center">
        <div className="lg:col-span-1">
          <CustomerPieChart />
        </div>
        <div className="lg:col-span-3">
          <CustomersModule pageSize={DASHBOARD_PAGE_SIZE} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardModule;
