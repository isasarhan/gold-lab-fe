import { FC } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import LoadingRegion from "./loading-region";

export interface CardsSkeletonProps {
  cards?: number;
  /** The same grid / flex classes as the real cards. */
  className: string;
  /** The same height as the real cards. */
  cardClassName: string;
}

const CardsSkeleton: FC<CardsSkeletonProps> = ({ cards = 4, className, cardClassName }) => (
  <LoadingRegion className={className}>
    {Array.from({ length: cards }, (_, card) => (
      <Card key={card} className={cn("w-full justify-center gap-3 p-6", cardClassName)}>
        <Skeleton className="h-5 w-2/3" />
      </Card>
    ))}
  </LoadingRegion>
);

export default CardsSkeleton;
