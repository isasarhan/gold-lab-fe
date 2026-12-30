import ChartSkeleton from "@/components/common/skeletons/chart-skeleton";
import LoadingRegion from "@/components/common/skeletons/loading-region";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** The size of the revenue and receipts charts. */
export const CHART_SIZE = "aspect-auto h-[300px] md:h-[400px] lg:h-[450px]";

export const CustomerCardSkeleton = () => (
  <LoadingRegion className="container mx-auto">
    <Card className="mb-4 h-101.25 md:h-71.25">
      <div className="flex items-center justify-between px-6">
        <div className="space-y-3">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="size-9" />
          <Skeleton className="size-9" />
        </div>
      </div>
      <CardContent className="grid gap-6 border-t pt-6 md:grid-cols-2">
        {[0, 1, 2, 3].map((field) => (
          <Skeleton key={field} className="h-8 w-44" />
        ))}
      </CardContent>
    </Card>
  </LoadingRegion>
);

const CustomerViewSkeleton = () => (
  <>
    <CustomerCardSkeleton />
    <Card className="mt-4">
      <CardContent>
        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          {[0, 1, 2, 3].map((field) => (
            <div key={field} className="w-full space-y-3">
              <Skeleton className="h-4.75 w-16" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="mb-2 h-9 w-64" />
        <ChartSkeleton className={CHART_SIZE} />
      </CardContent>
    </Card>
  </>
);

export default CustomerViewSkeleton;
