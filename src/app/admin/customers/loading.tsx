import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <TableSkeleton columns={7} toolbar />
    </PageSkeleton>
  );
}
