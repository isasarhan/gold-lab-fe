import LoadingRegion from "@/components/common/skeletons/loading-region";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const UserViewSkeleton = () => (
  <LoadingRegion>
    <Card className="h-97 items-center px-6">
      <Skeleton className="size-37.5 rounded-full" />
      <div className="flex flex-col items-center gap-2">
        {[0, 1, 2].map((line) => (
          <Skeleton key={line} className="h-7 w-48" />
        ))}
        <Skeleton className="h-9 w-40" />
      </div>
    </Card>
  </LoadingRegion>
);

export default UserViewSkeleton;
