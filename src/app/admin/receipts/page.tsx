import Title from "@/components/common/title";
import ReceiptsModule from "@/modules/admin/receipts";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

const ReceiptsPage = async () => {
  const session = await auth();
  const canAdd = canWrite(session?.user?.role, 'receipts');

  return (
    <>
      <Title
        text="All Receipts"
        buttonText={canAdd ? "Add Receipts" : undefined}
        url={canAdd ? "/admin/receipts/add" : undefined}
      />
      <ReceiptsModule canModify={canAdd} />
    </>
  );
};

export default ReceiptsPage;
