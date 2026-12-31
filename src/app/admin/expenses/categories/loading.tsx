import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <TableSkeleton columns={2} />
    </PageSkeleton>
  );
}
