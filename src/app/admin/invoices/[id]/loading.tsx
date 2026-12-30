import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import InvoiceViewSkeleton from "@/modules/admin/invoices/view/skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <InvoiceViewSkeleton />
    </PageSkeleton>
  );
}
