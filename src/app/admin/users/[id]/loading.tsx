import UserViewSkeleton from "@/modules/admin/users/view/skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <UserViewSkeleton />
    </PageSkeleton>
  );
}
