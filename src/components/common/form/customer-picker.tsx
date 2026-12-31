"use client";
import React from "react";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { CUSTOMER_PICKER_SIZE, customerOptions, customerPickerOptions } from "@/queries/customers";
import { ICustomer } from "@/types/customer";
import EntityPicker from "./entity-picker";

export interface FormCustomerPickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  id?: string;
  label: string;
  placeholder: string;
  /** For optional fields: a button with this text that empties the field. */
  clearText?: string;
  /** Called with the whole customer, e.g. to keep the name for a printed slip. */
  onPick?: (customer: ICustomer) => void;
}

const FormCustomerPicker = <T extends FieldValues>({
  control,
  name,
  id,
  label,
  placeholder,
  clearText,
  onPick,
}: FormCustomerPickerProps<T>) => {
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
              onPick={onPick}
              placeholder={placeholder}
              clearText={clearText}
              invalid={fieldState.invalid}
              searchOptions={(search) => customerPickerOptions(search)}
              detailOptions={(id) => customerOptions(id)}
              pageSize={CUSTOMER_PICKER_SIZE}
              messages="customerPicker"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  );
};

export default FormCustomerPicker;
