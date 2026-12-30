import { FC } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import LoadingRegion from "./loading-region";

const BARS = ["h-2/5", "h-3/5", "h-1/3", "h-4/5", "h-1/2", "h-2/3", "h-1/4", "h-3/4", "h-2/5", "h-3/5", "h-1/2", "h-1/3"];

export interface ChartSkeletonProps {
  shape?: "bars" | "pie";
  /** The same size classes as the real chart. */
  className?: string;
}

const ChartSkeleton: FC<ChartSkeletonProps> = ({ shape = "bars", className }) => (
  <LoadingRegion>
    {shape === "pie" ? (
      <div className={cn("mx-auto flex aspect-square max-h-62.5 items-center justify-center", className)}>
        <Skeleton className="aspect-square w-4/5 rounded-full" />
      </div>
    ) : (
      <div className={cn("flex aspect-video w-full items-end gap-2 md:gap-4", className)}>
        {BARS.map((height, bar) => (
          <Skeleton key={bar} className={cn("flex-1 rounded-b-none", height)} />
        ))}
      </div>
    )}
  </LoadingRegion>
);

export default ChartSkeleton;
