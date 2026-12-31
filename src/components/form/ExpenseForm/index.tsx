import type { FC } from "react";
import Link from "next/link";
import FormAutocomplete from "@/components/common/form/autocomplete";
import FormDate from "@/components/common/form/date";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import FormTextArea from "@/components/common/form/textarea";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { useExpenseCategorySelect } from "@/hooks/use-expense-category-select";
import { EXPENSE_TYPE_LABELS, ExpenseType } from "@/types/expense";
import { FormTypes } from "@/types/form";
import { ExpenseValues } from "./validation";

interface ExpenseFormProps extends FormTypes<ExpenseValues> {
  submitText?: string;
}

const ExpenseForm: FC<ExpenseFormProps> = ({ form, onSubmit, onError, isLoading, submitText = "Add" }) => {
  const { control, handleSubmit } = form;
  const categories = useExpenseCategorySelect();

  return (
    <form onSubmit={handleSubmit(onSubmit, onError)}>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-3">
          {categories.isEmpty && (
            <p className="text-sm text-muted-foreground">
              There are no categories yet.{" "}
              <Link href="/admin/expenses/categories" className="font-medium text-primary underline">
                Add one first
              </Link>
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <FormInput
              control={control}
              name="amount"
              label="Amount ($)"
              placeholder="Enter amount"
              inputMode="decimal"
            />
            <FormDate control={control} name="date" label="Date" placeholder="Pick a date" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <FormAutocomplete
              control={control}
              name="category"
              label="Category"
              placeholder="Select category"
              options={categories.options}
              emptyText={categories.emptyText}
            />
            <FormSelect
              control={control}
              name="type"
              label="Type"
              placeholder="Select type"
              options={Object.values(ExpenseType).map((type) => ({ value: type, label: EXPENSE_TYPE_LABELS[type] }))}
            />
          </div>
          <FormTextArea
            control={control}
            name="description"
            label="Description (optional)"
            placeholder="What was it for?"
          />
        </div>
        <Button type="submit" className="w-full" loading={isLoading}>
          {submitText}
        </Button>
      </CardContent>
    </form>
  );
};

export default ExpenseForm;
