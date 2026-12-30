import { FC } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import LoadingRegion from "./loading-region";

export interface TableSkeletonProps {
  columns?: number;
  rows?: number;
  /** Also reserve space for the total / pagination bar. */
  toolbar?: boolean;
}

const range = (length: number) => Array.from({ length }, (_, i) => i);

// Same boxes and heights as common/table.tsx, so nothing jumps when the rows arrive.
const TableSkeleton: FC<TableSkeletonProps> = ({ columns = 5, rows = 8, toolbar = false }) => (
  <LoadingRegion className="space-y-3">
    {toolbar && (
      <div className="flex h-15 items-center justify-between rounded-xl border bg-card px-4 shadow-sm">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-8 w-48" />
        <div className="hidden sm:block" />
      </div>
    )}

    <Card className="hidden gap-0 overflow-hidden rounded-xl py-0 shadow-sm sm:block">
      <div className="flex h-11 items-center border-b border-primary/20 bg-primary/10">
        {range(columns).map((column) => (
          <div key={column} className="flex flex-1 justify-center px-4">
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
      {range(rows).map((row) => (
        <div
          key={row}
          className={cn("flex h-12 items-center border-b last:border-0", row % 2 === 1 && "bg-primary/5")}
        >
          {range(columns).map((column) => (
            <div key={column} className="flex flex-1 justify-center px-4">
              <Skeleton className="h-4 w-full max-w-24" />
            </div>
          ))}
        </div>
      ))}
    </Card>

    <div className="grid grid-cols-1 gap-3 sm:hidden">
      {range(3).map((card) => (
        <Card key={card} className="gap-0 overflow-hidden rounded-xl py-0 shadow-sm">
          <div className="h-1 w-full bg-primary/60" />
          <div className="space-y-2.5 p-4">
            {range(columns).map((line) => (
              <div key={line} className="flex h-5 items-center justify-between gap-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-28" />
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  </LoadingRegion>
);

export default TableSkeleton;
