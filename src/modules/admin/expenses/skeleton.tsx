import { FC } from "react";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

/** The total and the table, for the module and loading.tsx. */
const ExpensesSkeleton: FC<{ columns?: number }> = ({ columns = 6 }) => (
  <>
    <div aria-hidden="true" className="flex h-15 items-center justify-between rounded-xl border bg-card px-4 shadow-sm">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-6 w-28" />
    </div>
    <TableSkeleton columns={columns} pagination />
  </>
);

export default ExpensesSkeleton;
