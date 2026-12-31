import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import ExpensesSkeleton, { ExpensesFilterSkeleton } from "@/modules/admin/expenses/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <ExpensesFilterSkeleton />
        <ExpensesSkeleton />
      </div>
    </PageSkeleton>
  );
}
