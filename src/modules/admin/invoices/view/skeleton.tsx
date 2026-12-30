import DetailSkeleton from "@/components/common/skeletons/detail-skeleton";

// 9 = the columns of components/columns/order-items-columns.tsx
const InvoiceViewSkeleton = () => <DetailSkeleton cards={6} columns={9} />;

export default InvoiceViewSkeleton;
