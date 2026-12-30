"use client";
import React from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { EMPLOYEE_PICKER_SIZE, employeeOptions, employeePickerOptions } from "@/queries/employees";
import EntityPicker from "./entity-picker";

export interface FormEmployeePickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  id?: string;
  label: string;
  placeholder: string;
  /** For optional fields: the text of the button that empties the field. */
  clearText?: string;
}

const FormEmployeePicker = <T extends FieldValues>({
  control,
  name,
  id,
  label,
  placeholder,
  clearText,
}: FormEmployeePickerProps<T>) => {
  const formId = id ?? name;

  return (
    <FieldGroup>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={formId}>{label}</FieldLabel>
            <EntityPicker
              id={formId}
              value={field.value}
              onChange={field.onChange}
              placeholder={placeholder}
              clearText={clearText}
              invalid={fieldState.invalid}
              searchOptions={(search) => employeePickerOptions(search)}
              detailOptions={(id) => employeeOptions(id)}
              pageSize={EMPLOYEE_PICKER_SIZE}
              messages="employeePicker"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  );
};

export default FormEmployeePicker;
