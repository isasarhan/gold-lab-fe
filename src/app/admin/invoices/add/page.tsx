import Title from "@/components/common/title";
import AddInvoiceModule from "@/modules/admin/invoices/add";
import { customerSelectOptions } from "@/queries/customers";
import Prefetch from "@/queries/prefetch";

const AddInvoicePage = () => (
  <>
    <Title text="New Invoice" goBack={true} />
    <Prefetch queries={(http) => [customerSelectOptions(http)]}>
      <AddInvoiceModule />
    </Prefetch>
  </>
);

export default AddInvoicePage;
