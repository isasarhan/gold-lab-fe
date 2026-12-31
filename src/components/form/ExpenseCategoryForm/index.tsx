import type { FC } from "react";
import FormInput from "@/components/common/form/input";
import { Button } from "@/components/ui/button";
import { FormTypes } from "@/types/form";
import { ExpenseCategoryValues } from "./validation";

const ExpenseCategoryForm: FC<FormTypes<ExpenseCategoryValues>> = ({ form, onSubmit, onError, isLoading }) => (
  <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-3">
    <FormInput control={form.control} name="name" label="Name" placeholder="e.g. Materials" />
    <Button type="submit" className="w-full" loading={isLoading}>
      Save
    </Button>
  </form>
);

export default ExpenseCategoryForm;
