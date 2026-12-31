import Title from "@/components/common/title";
import ExpenseCategoriesModule from "@/modules/admin/expenses/categories";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { expenseCategoryListOptions } from "@/queries/expense-categories";
import Prefetch from "@/queries/prefetch";

const ExpenseCategoriesPage = async () => {
  const session = await auth();
  const role = session?.user?.role;

  return (
    <>
      <Title text="Expense Categories" />
      <Prefetch queries={(http) => (canRead(role, 'expenses') ? [expenseCategoryListOptions(http)] : [])}>
        <ExpenseCategoriesModule canModify={canWrite(role, 'expenses')} />
      </Prefetch>
    </>
  );
};

export default ExpenseCategoriesPage;
