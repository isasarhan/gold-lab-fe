import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import OverviewSkeleton from "@/modules/admin/factory/overview/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <OverviewSkeleton />
    </PageSkeleton>
  );
}
