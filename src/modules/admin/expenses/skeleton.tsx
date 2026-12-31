import { FC } from "react";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** The filter card, showing one month. */
export const ExpensesFilterSkeleton: FC = () => (
  <Card aria-hidden="true" className="p-5">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 6 }, (_, field) => (
        <div key={field} className={cn("space-y-3", field === 2 && "md:col-span-2")}>
          <Skeleton className="h-4.75 w-20" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
      <Skeleton className="h-9 w-full self-end" />
    </div>
  </Card>
);

/** The total and the table, for the module and loading.tsx. */
const ExpensesSkeleton: FC<{ columns?: number }> = ({ columns = 6 }) => (
  <>
    <div aria-hidden="true" className="flex h-15 items-center justify-between rounded-xl border bg-card px-4 shadow-sm">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-6 w-28" />
    </div>
    <TableSkeleton columns={columns} toolbar />
  </>
);

export default ExpensesSkeleton;
