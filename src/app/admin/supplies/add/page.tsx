import Title from "@/components/common/title";
import AddSupplyModule from "@/modules/admin/supplies/add";
import { supplierListOptions } from "@/queries/suppliers";
import Prefetch from "@/queries/prefetch";

const AddSupplyPage = () => (
  <>
    <Title text="New Supply" />
    <Prefetch queries={(http) => [supplierListOptions(http)]}>
      <AddSupplyModule />
    </Prefetch>
  </>
);

export default AddSupplyPage;
