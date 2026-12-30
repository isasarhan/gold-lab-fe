import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import PageSkeleton from "@/components/common/skeletons/page-skeleton";

export default function Loading() {
  return (
    <PageSkeleton>
      <FormSkeleton heading={false} cards={[3, 5]} />
    </PageSkeleton>
  );
}
