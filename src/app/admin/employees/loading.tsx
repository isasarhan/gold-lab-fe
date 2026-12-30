import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <TableSkeleton columns={6} toolbar />
    </PageSkeleton>
  );
}
