import Title from "@/components/common/title";
import BalancesModule from "@/modules/admin/balances";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

const BalancesPage = async () => {
  const session = await auth();
  const canModify = canWrite(session?.user?.role, 'balances');

  return (
    <>
      <Title text="All Balances" />
      <BalancesModule canModify={canModify} />
    </>
  );
};

export default BalancesPage;
