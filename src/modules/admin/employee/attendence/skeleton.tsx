import ChartSkeleton from "@/components/common/skeletons/chart-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const CHART_SIZE = "aspect-auto h-[300px] md:h-[400px] lg:h-[450px]";

const AttendanceSkeleton = () => (
  <Card>
    <CardContent className="w-full">
      <div className="mb-3 flex items-center gap-3 pe-8">
        {[0, 1, 2].map((field) => (
          <div key={field} className="w-full space-y-3">
            <Skeleton className="h-4.75 w-16" />
            <Skeleton className="h-9 w-full" />
          </div>
        ))}
        <Skeleton className="mt-3 h-9 w-36 shrink-0" />
      </div>
      <Skeleton className="mb-2 h-9 w-44" />
      <ChartSkeleton className={CHART_SIZE} />
    </CardContent>
  </Card>
);

export default AttendanceSkeleton;
