import { FC } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export interface ToolbarSkeletonProps {
  /** The page has a filter icon. */
  filters?: boolean;
  /** The page always shows a filter, e.g. the current month. */
  labels?: boolean;
}

/** The search box and filters of common/table-toolbar.tsx, for loading.tsx files. */
const ToolbarSkeleton: FC<ToolbarSkeletonProps> = ({ filters = false, labels = false }) => (
  <div aria-hidden="true" className="space-y-3">
    <div className="flex gap-2">
      <Skeleton className="h-9 flex-1" />
      {filters && <Skeleton className="size-9" />}
    </div>
    {labels && <Skeleton className="h-7 w-32 rounded-full" />}
  </div>
);

export default ToolbarSkeleton;
