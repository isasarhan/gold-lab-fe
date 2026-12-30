import { FormTypes } from "@/types/form";
import type { FC } from "react";
import { CardContent } from "@/components/ui/card";
import FormInput from "@/components/common/form/input";
import { Button } from "@/components/ui/button";
import { SalaryPaymentValues } from "./validation";
import { useEmployeeSelect } from "@/hooks/use-employee-select";
import FormAutocomplete from "@/components/common/form/autocomplete";
import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import { MonthEnum, months, years } from "@/lib/dates";
import { PaymentTypeEnum } from "@/types/salary-payment";
import FormTextArea from "@/components/common/form/textarea";

const SalaryPaymentForm: FC<FormTypes<SalaryPaymentValues>> = ({
  form,
  onSubmit,
  onError,
  isLoading,
}) => {
  const { control, handleSubmit } = form;
  const employees = useEmployeeSelect();
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit, onError)}>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              <FormAutocomplete
                control={control}
                name="employee"
                label="Employeer"
                placeholder="Select employee"
                options={employees.options}
                emptyText={employees.emptyText}
              />
              <FormDate
                control={control}
                name="date"
                label="Date"
                placeholder="Pick a date"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <FormSelect
                  control={control}
                  name="year"
                  label="Year"
                  defaultValue={new Date().getFullYear().toString()}
                  placeholder="Select year"
                  options={years.map((year) => ({
                    key: `${year}`,
                    value: `${year}`,
                    label: `${year}`,
                  }))}
                />
              </div>
              <div className="flex-1">
                <FormSelect
                  control={control}
                  name="month"
                  label="Month"
                  defaultValue={months[new Date().getMonth()]}
                  placeholder="Select Month"
                  options={Object.values(MonthEnum).map((month) => ({
                    label: month,
                    value: month,
                  }))}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <FormInput
                control={control}
                name="amount"
                label="Amount"
                placeholder="Enter payment amount"
              />
              <FormSelect
                control={control}
                name="type"
                label="Payment Type"
                placeholder="Select Type"
                options={Object.values(PaymentTypeEnum).map((month) => ({
                  label: month,
                  value: month,
                }))}
              />
            </div>
            <FormTextArea
              control={control}
              name="description"
              label="Description"
              placeholder="Enter description"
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

export default SalaryPaymentForm;
