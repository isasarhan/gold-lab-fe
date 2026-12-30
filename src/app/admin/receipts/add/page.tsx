import Title from "@/components/common/title";
import AddReceiptModule from "@/modules/admin/receipts/add";
import { customerPickerOptions } from "@/queries/customers";
import Prefetch from "@/queries/prefetch";

const AddRecieptsPage = () => {
  return (
    <>
      <Title text="New Receipt" />
      <Prefetch queries={(http) => [customerPickerOptions("", http)]}>
        <AddReceiptModule />
      </Prefetch>
    </>
  );
};

export default AddRecieptsPage;
