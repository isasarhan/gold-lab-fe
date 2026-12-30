import FilterSkeleton from "@/components/common/skeletons/filter-skeleton";
import SalaryCardsSkeleton from "@/modules/admin/salary-payments/skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-5">
        <FilterSkeleton />
        <SalaryCardsSkeleton />
      </div>
    </PageSkeleton>
  );
}
