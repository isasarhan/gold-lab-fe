import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import CustomerViewSkeleton from "@/modules/admin/customers/view/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <CustomerViewSkeleton />
    </PageSkeleton>
  );
}
