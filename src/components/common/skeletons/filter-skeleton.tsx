import { FC } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** The customer / supplier + dates filter card, for loading.tsx files. */
const FilterSkeleton: FC = () => (
  <Card aria-hidden="true" className="p-5">
    <div className="flex w-full flex-col gap-3 md:flex-row">
      {[0, 1, 2].map((field) => (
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
