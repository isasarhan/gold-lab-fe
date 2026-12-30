import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import ReceiptViewSkeleton from "@/modules/admin/receipts/view/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <ReceiptViewSkeleton />
    </PageSkeleton>
  );
}
