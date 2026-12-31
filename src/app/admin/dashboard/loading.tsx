import ChartSkeleton from "@/components/common/skeletons/chart-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import ToolbarSkeleton from "@/components/common/skeletons/toolbar-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardTotalsSkeleton } from "@/modules/admin/dashboard/totals";

export default function Loading() {
  return (
    <div className="flex flex-col gap-5">
      <DashboardTotalsSkeleton />
      <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-4">
        <Card>
          <CardContent>
            <ChartSkeleton shape="pie" />
          </CardContent>
        </Card>
        <div className="lg:col-span-3">
          <div className="flex flex-col gap-3 pb-7">
            <ToolbarSkeleton />
            <TableSkeleton columns={6} rows={10} pagination />
          </div>
        </div>
      </div>
    </div>
  );
}
