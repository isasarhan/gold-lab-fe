import Title from "@/components/common/title";
import SuppliersModule from "@/modules/admin/suppliers";
import { getAllSuppliers } from "@/network/external/supplier";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";

const SuppliersPage = async () => {
  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'suppliers');

  const data = await getAllSuppliers();
  return (
    <>
      <Title
        text="All Suppliers"
        buttonText={canAdd ? "Add Supplier" : undefined}
        url={canAdd ? "/admin/suppliers/add" : undefined}
      />
      <SuppliersModule suppliers={data} canModify={canAdd} />
    </>
  );
};

export default SuppliersPage;
