import Title from "@/components/common/title";
import InvoicesModule from "@/modules/admin/invoices";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { customerSelectOptions } from "@/queries/customers";
import { PageSearchParams, transactionFilters } from "@/queries/filters";
import { invoiceListOptions } from "@/queries/invoices";
import Prefetch from "@/queries/prefetch";
import { FC } from "react";

export interface InvoicesPageProps {
  searchParams: Promise<PageSearchParams>;
}

const InvoicesPage: FC<InvoicesPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'invoices');

  return (
    <>
      <Title
        text="All Invoices"
        buttonText={canAdd ? "Add Invoice" : undefined}
        url={canAdd ? "/admin/invoices/add" : undefined}
      />
      <Prefetch
        queries={(http) => [
          customerSelectOptions(http),
          ...(canRead(role, 'invoices') ? [invoiceListOptions(transactionFilters(params), http)] : []),
        ]}
      >
        <InvoicesModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default InvoicesPage;
