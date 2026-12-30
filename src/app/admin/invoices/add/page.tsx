import Title from "@/components/common/title";
import AddInvoiceModule from "@/modules/admin/invoices/add";
import { customerPickerOptions } from "@/queries/customers";
import Prefetch from "@/queries/prefetch";

const AddInvoicePage = () => (
  <>
    <Title text="New Invoice" goBack={true} />
    <Prefetch queries={(http) => [customerPickerOptions("", http)]}>
      <AddInvoiceModule />
    </Prefetch>
  </>
);

export default AddInvoicePage;
