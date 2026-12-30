import { FC } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import LoadingRegion from "./loading-region";
import TableSkeleton from "./table-skeleton";

export interface DetailSkeletonProps {
  /** Info cards above the table. */
  cards?: number;
  columns?: number;
}

// A print button, a grid of info cards, then a table (invoice and receipt views).
const DetailSkeleton: FC<DetailSkeletonProps> = ({ cards = 6, columns = 5 }) => (
  <div>
    <LoadingRegion>
      <div className="mb-4 flex justify-end">
        <Skeleton className="h-9 w-24" />
      </div>
      <div className="mb-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, card) => (
          <Card key={card}>
            <CardContent className="flex h-5.5 items-center justify-center">
              <Skeleton className="h-4 w-40" />
            </CardContent>
          </Card>
        ))}
      </div>
    </LoadingRegion>
    <TableSkeleton columns={columns} rows={4} />
  </div>
);

export default DetailSkeleton;
