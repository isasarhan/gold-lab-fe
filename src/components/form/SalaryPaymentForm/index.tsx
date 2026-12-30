import { FormTypes } from "@/types/form";
import type { FC } from "react";
import { CardContent } from "@/components/ui/card";
import FormInput from "@/components/common/form/input";
import { Button } from "@/components/ui/button";
import { SalaryPaymentValues } from "./validation";
import FormEmployeePicker from "@/components/common/form/employee-picker";
import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import { PaymentTypeEnum } from "@/types/salary-payment";
import FormTextArea from "@/components/common/form/textarea";

interface SalaryPaymentFormProps extends FormTypes<SalaryPaymentValues> {
  submitText?: string;
}

const SalaryPaymentForm: FC<SalaryPaymentFormProps> = ({
  form,
  onSubmit,
  onError,
  isLoading,
  hiddenInputs = [],
  submitText = "Add",
}) => {
  const { control, handleSubmit } = form;
  return (
    <>
      <form onSubmit={handleSubmit(onSubmit, onError)}>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
              {!hiddenInputs.includes("employee") && (
                <FormEmployeePicker
                  control={control}
                  name="employee"
                  label="Employee"
                  placeholder="Select employee"
                />
              )}
              <FormDate
                control={control}
                name="date"
                label="Date"
                placeholder="Pick a date"
              />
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
                options={Object.values(PaymentTypeEnum).map((type) => ({
                  label: type,
                  value: type,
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
            {submitText}
          </Button>
        </CardContent>
      </form>
    </>
  );
};

export default SalaryPaymentForm;
