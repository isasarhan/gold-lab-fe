import PageSkeleton from "@/components/common/skeletons/page-skeleton";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <FormSkeleton cards={[3, 4, 6]} />
    </PageSkeleton>
  );
}
