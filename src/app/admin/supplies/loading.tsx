import FilterSkeleton from "@/components/common/skeletons/filter-skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <FilterSkeleton />
        <TableSkeleton columns={9} toolbar />
      </div>
    </PageSkeleton>
  );
}
