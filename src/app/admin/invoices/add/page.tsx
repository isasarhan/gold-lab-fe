import Title from "@/components/common/title";
import AddInvoiceModule from "@/modules/admin/invoices/add";

const AddInvoicePage = () => (
  <>
    <Title text="New Invoice" goBack={true} />
    <AddInvoiceModule />
  </>
);

export default AddInvoicePage;
