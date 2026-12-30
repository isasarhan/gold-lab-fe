import FilterSkeleton from "@/components/common/skeletons/filter-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <FilterSkeleton fields={4} />
        <TableSkeleton columns={7} toolbar />
      </div>
    </PageSkeleton>
  );
}
