import Title from "@/components/common/title";
import AddPaymentModule from "@/modules/admin/payments/add";
import { supplierListOptions } from "@/queries/suppliers";
import Prefetch from "@/queries/prefetch";

const AddPaymentPage = () => (
  <>
    <Title text="New Payment" />
    <Prefetch queries={(http) => [supplierListOptions(http)]}>
      <AddPaymentModule />
    </Prefetch>
  </>
);

export default AddPaymentPage;
