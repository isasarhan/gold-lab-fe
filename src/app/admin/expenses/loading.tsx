import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import ToolbarSkeleton from "@/components/common/skeletons/toolbar-skeleton";
import ExpensesSkeleton from "@/modules/admin/expenses/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <ToolbarSkeleton filters labels />
        <ExpensesSkeleton />
      </div>
    </PageSkeleton>
  );
}
