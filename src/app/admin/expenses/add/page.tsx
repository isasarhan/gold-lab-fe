import Title from "@/components/common/title";
import AddExpenseModule from "@/modules/admin/expenses/add";
import { expenseCategoryListOptions } from "@/queries/expense-categories";
import Prefetch from "@/queries/prefetch";

const AddExpensePage = () => (
  <>
    <Title text="Add Expense" goBack={true} />
    <Prefetch queries={(http) => [expenseCategoryListOptions(http)]}>
      <AddExpenseModule />
    </Prefetch>
  </>
);

export default AddExpensePage;
