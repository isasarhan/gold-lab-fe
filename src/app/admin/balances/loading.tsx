import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import ToolbarSkeleton from "@/components/common/skeletons/toolbar-skeleton";
import { MarketTotalsSkeleton } from "@/components/common/market-totals";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <MarketTotalsSkeleton />
        <ToolbarSkeleton filters />
        <TableSkeleton columns={4} pagination />
      </div>
    </PageSkeleton>
  );
}
