import Title from "@/components/common/title";
import AddSalaryPaymentModule from "@/modules/admin/salary-payments/add";
import { employeeSelectOptions } from "@/queries/employees";
import Prefetch from "@/queries/prefetch";

const AddSalaryPaymentPage = () => (
  <>
    <Title text="Add Salary Payments" goBack={true} />
    <Prefetch queries={(http) => [employeeSelectOptions(http)]}>
      <AddSalaryPaymentModule />
    </Prefetch>
  </>
);

export default AddSalaryPaymentPage;
