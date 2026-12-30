import Title from "@/components/common/title";
import SuppliersModule from "@/modules/admin/suppliers";
import Prefetch from "@/queries/prefetch";
import { supplierListOptions } from "@/queries/suppliers";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

const SuppliersPage = async () => {
  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'suppliers');

  return (
    <>
      <Title
        text="All Suppliers"
        buttonText={canAdd ? "Add Supplier" : undefined}
        url={canAdd ? "/admin/suppliers/add" : undefined}
      />
      <Prefetch queries={(http) => [supplierListOptions(http)]}>
        <SuppliersModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default SuppliersPage;
