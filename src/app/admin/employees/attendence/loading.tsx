import AttendanceSkeleton from "@/modules/admin/employee/attendence/skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <AttendanceSkeleton />
    </PageSkeleton>
  );
}
