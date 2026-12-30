import Title from "@/components/common/title";
import ReceiptsModule from "@/modules/admin/receipts";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { customerSelectOptions } from "@/queries/customers";
import { PageSearchParams, transactionFilters } from "@/queries/filters";
import { receiptListOptions } from "@/queries/receipts";
import Prefetch from "@/queries/prefetch";
import { FC } from "react";

export interface ReceiptsPageProps {
  searchParams: Promise<PageSearchParams>;
}

const ReceiptsPage: FC<ReceiptsPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'receipts');

  return (
    <>
      <Title
        text="All Receipts"
        buttonText={canAdd ? "Add Receipts" : undefined}
        url={canAdd ? "/admin/receipts/add" : undefined}
      />
      <Prefetch
        queries={(http) => [
          customerSelectOptions(http),
          ...(canRead(role, 'receipts') ? [receiptListOptions(transactionFilters(params), http)] : []),
        ]}
      >
        <ReceiptsModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default ReceiptsPage;
