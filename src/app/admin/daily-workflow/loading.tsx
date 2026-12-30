import FilterSkeleton from "@/components/common/skeletons/filter-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-5">
        <FilterSkeleton />
        <TableSkeleton columns={4} rows={4} />
      </div>
    </PageSkeleton>
  );
}
