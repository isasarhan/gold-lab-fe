import { FormTypes } from "@/types/form";
import type { FC } from "react";
import { CardContent } from "@/components/ui/card";
import FormInput from "@/components/common/form/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Controller } from "react-hook-form";
import SectionsField from "./sections-field";
import { EmployeeValues } from "./validation";

const EmployeeForm: FC<FormTypes<EmployeeValues>> = ({
  form,
  onSubmit,
  onError,
  isLoading,
}) => {
  const { control, handleSubmit } = form;
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit, onError)}>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3">
            <div className="flex gap-3 w-1/2 ">
              <FormInput
                className=""
                control={control}
                name="name"
                label="Full Name"
                placeholder="Enter employee name"
              />
            </div>
            <div className="flex gap-3">
              <FormInput
                control={control}
                name="email"
                label="Email"
                placeholder="Optional"
              />

              <FormInput
                control={control}
                name="phone"
                label="Phone"
                placeholder="Optional"
              />
            </div>
            <div className="flex gap-3">
              <FormInput
                control={control}
                name="position"
                label="Position"
                placeholder="Enter employee position"
              />
              <FormInput
                control={control}
                name="salary"
                label="Salary"
                placeholder="Enter employee salary"
              />
            </div>
            <SectionsField control={control} />
            <Controller
              control={control}
              name="active"
              render={({ field }) => (
                <label className="flex w-fit cursor-pointer items-center gap-3 text-sm">
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                  <span>
                    <span className="font-medium">Active</span>
                    <span className="block text-xs text-muted-foreground">Inactive people can hand back factory gold, but not receive it.</span>
                  </span>
                </label>
              )}
            />
          </div>
          <Button type="submit" className="w-full" loading={isLoading}>
            Add
          </Button>
        </CardContent>
      </form>
    </>
  );
};

export default EmployeeForm;
