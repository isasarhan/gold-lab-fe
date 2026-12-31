import { FC } from "react";
import CardsSkeleton from "@/components/common/skeletons/cards-skeleton";

export const TOTALS_LAYOUT = "grid grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4";
export const SECTIONS_LAYOUT = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

const OverviewSkeleton: FC = () => (
  <div className="space-y-4">
    <CardsSkeleton cards={4} className={TOTALS_LAYOUT} cardClassName="h-37.5 sm:h-32.5 lg:h-34.5" />
    <CardsSkeleton cards={12} className={SECTIONS_LAYOUT} cardClassName="h-21" />
  </div>
);

export default OverviewSkeleton;
