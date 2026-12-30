import CardsSkeleton from "@/components/common/skeletons/cards-skeleton";

export const SALARY_GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4";

const SalaryCardsSkeleton = () => <CardsSkeleton cards={4} className={SALARY_GRID} cardClassName="h-42.5" />;

export default SalaryCardsSkeleton;
