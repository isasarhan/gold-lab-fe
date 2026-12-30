import DetailSkeleton from "@/components/common/skeletons/detail-skeleton";

// 7 = the columns of components/columns/receipts-columns.tsx without View
const ReceiptViewSkeleton = () => <DetailSkeleton cards={6} columns={7} />;

export default ReceiptViewSkeleton;
