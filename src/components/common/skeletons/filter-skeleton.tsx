import { FC } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** The filter card (a person and dates), for loading.tsx files. */
const FilterSkeleton: FC<{ fields?: number }> = ({ fields = 3 }) => (
  <Card aria-hidden="true" className="p-5">
    <div className="flex w-full flex-col gap-3 md:flex-row">
      {Array.from({ length: fields }, (_, field) => (
        <div key={field} className="flex-1 space-y-3">
          <Skeleton className="h-4.75 w-20" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
      <div className="flex flex-1 flex-col justify-end">
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  </Card>
);

export default FilterSkeleton;
