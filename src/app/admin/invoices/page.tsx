import Title from "@/components/common/title";
import InvoicesModule from "@/modules/admin/invoices";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

const InvoicesPage = async () => {
  const session = await auth();
  const canAdd = canWrite(session?.user?.role, 'invoices');

  return (
    <>
      <Title
        text="All Invoices"
        buttonText={canAdd ? "Add Invoice" : undefined}
        url={canAdd ? "/admin/invoices/add" : undefined}
      />
      <InvoicesModule canModify={canAdd} />
    </>
  );
};

export default InvoicesPage;
