import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import ToolbarSkeleton from "@/components/common/skeletons/toolbar-skeleton";
import { BalanceTotalsSkeleton } from "@/modules/admin/balances/totals";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <BalanceTotalsSkeleton />
        <ToolbarSkeleton filters />
        <TableSkeleton columns={4} pagination />
      </div>
    </PageSkeleton>
  );
}
