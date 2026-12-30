"use client";
import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import { CUSTOMER_PICKER_SIZE, customerOptions, customerPickerOptions } from "@/queries/customers";
import { ICustomer } from "@/types/customer";

interface CustomerPickerProps {
  id: string;
  /** The customer's id. */
  value?: string;
  onChange: (id: string) => void;
  onPick?: (customer: ICustomer) => void;
  placeholder: string;
  invalid?: boolean;
}

/** Searches the API as you type, so every customer can be found, however many there are. */
const CustomerPicker = ({ id, value, onChange, onPick, placeholder, invalid }: CustomerPickerProps) => {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlighted, setHighlighted] = useState("");
  const [picked, setPicked] = useState<ICustomer | null>(null);

  const term = useDebouncedValue(search.trim());
  const { data, isError, isPlaceholderData, refetch } = useQuery(customerPickerOptions(term));
  const customers = data?.data ?? [];
  const searching = isPlaceholderData || term !== search.trim();

  // cmdk only highlights the first item when it does the filtering itself; Enter picks the highlighted one.
  useEffect(() => {
    if (!searching) setHighlighted(data?.data[0]?._id ?? "");
  }, [data, searching, open]);

  // The form can start with a customer (edit page, filters in the URL): look up the name.
  const known = [picked, ...customers].find((customer) => customer && customer._id === value);
  const { data: loaded, isError: lookupFailed } = useQuery({ ...customerOptions(value ?? ""), enabled: !!value && !known });
  const selected = value ? (known ?? loaded) : undefined;
  const label = !value ? placeholder : (selected?.name ?? t(lookupFailed ? "customerPicker.unknown" : "data.loading"));

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSearch("");
  };

  const handleSelect = (customer: ICustomer) => {
    setPicked(customer);
    onChange(customer._id!);
    onPick?.(customer);
    handleOpenChange(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid}
          className="w-full justify-between"
        >
          <span className="truncate">{label}</span>
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start">
        {/* The API does the filtering. */}
        <Command
          shouldFilter={false}
          value={highlighted}
          onValueChange={setHighlighted}
          onKeyDown={(e) => {
            // The list still shows the previous search: Enter would pick the wrong customer.
            if (e.key === "Enter" && searching) e.preventDefault();
          }}
        >
          <CommandInput value={search} onValueChange={setSearch} placeholder={t("customerPicker.search")} />
          <CommandList aria-busy={searching} className={cn("transition-opacity", searching && "opacity-60")}>
            {customers.length > 0 ? (
              <CommandGroup>
                {customers.map((customer) => (
                  <CommandItem key={customer._id} value={customer._id} onSelect={() => handleSelect(customer)}>
                    <span className="truncate">{customer.name}</span>
                    {customer.phone && (
                      <span dir="ltr" className="shrink-0 text-xs text-muted-foreground">{customer.phone}</span>
                    )}
                    <Check className={cn("ms-auto", customer._id === value ? "opacity-100" : "opacity-0")} />
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              <div role="status" className="py-6 text-center text-sm">
                {isError ? (
                  <>
                    <p>{t("data.optionsFailed")}</p>
                    <Button type="button" variant="link" size="sm" onClick={() => refetch()}>
                      {t("data.retry")}
                    </Button>
                  </>
                ) : data && !searching ? (
                  t("customerPicker.none")
                ) : (
                  t("data.loading")
                )}
              </div>
            )}
          </CommandList>
          {customers.length === CUSTOMER_PICKER_SIZE && (
            <p className="border-t px-3 py-2 text-xs text-muted-foreground">{t("customerPicker.more")}</p>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export interface FormCustomerPickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  id?: string;
  label: string;
  placeholder: string;
  /** Called with the whole customer, e.g. to keep the name for a printed slip. */
  onPick?: (customer: ICustomer) => void;
}

const FormCustomerPicker = <T extends FieldValues>({
  control,
  name,
  id,
  label,
  placeholder,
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
            <CustomerPicker
              id={formId}
              value={field.value}
              onChange={field.onChange}
              onPick={onPick}
              placeholder={placeholder}
              invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  );
};

export default FormCustomerPicker;
