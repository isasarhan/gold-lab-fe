import { FC } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import LoadingRegion from "./loading-region";

export interface FormSkeletonProps {
  /** Number of fields in each card. */
  cards?: number[];
  /** Also reserve space for the sticky Save bar of the multi-item forms. */
  actionBar?: boolean;
  /** The small edit forms: no heading, one field per row and a full-width button. */
  stacked?: boolean;
  /** The cards of the bigger forms have a title. */
  heading?: boolean;
  /** The form has a line of text above its fields. */
  description?: boolean;
}

const FormSkeleton: FC<FormSkeletonProps> = ({ cards = [4], actionBar = false, stacked = false, heading = !stacked, description = false }) => (
  <LoadingRegion className="space-y-3">
    {actionBar && (
      <div className="flex flex-col gap-3 rounded-lg border px-4 py-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <Skeleton className="h-4 w-40" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>
    )}
    {cards.map((fields, card) => (
      <Card key={card} className={stacked ? "p-6" : "p-5"}>
        {description && <Skeleton className="h-6.25 w-64 max-w-full" />}
        {heading && <Skeleton className="h-5 w-32" />}
        <div className={cn("grid grid-cols-1 gap-x-3", stacked ? "gap-y-4" : "gap-y-6 lg:grid-cols-3")}>
          {Array.from({ length: fields }, (_, field) => (
            <div key={field} className="space-y-3">
              <Skeleton className="h-4.75 w-20" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
          {stacked && <Skeleton className="h-9 w-full" />}
        </div>
      </Card>
    ))}
  </LoadingRegion>
);

export default FormSkeleton;
