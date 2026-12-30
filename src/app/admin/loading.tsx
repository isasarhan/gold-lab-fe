import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";

// Used by areas that don't have their own loading.tsx.
export default function Loading() {
  return (
    <PageSkeleton>
      <TableSkeleton />
    </PageSkeleton>
  );
}
