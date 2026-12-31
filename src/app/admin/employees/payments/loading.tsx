import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import ToolbarSkeleton from "@/components/common/skeletons/toolbar-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <div className="flex flex-col gap-3 pb-7">
        <ToolbarSkeleton filters labels />
        <TableSkeleton columns={7} pagination />
      </div>
    </PageSkeleton>
  );
}
