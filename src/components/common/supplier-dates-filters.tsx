"use client";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import FormDate from "@/components/common/form/date";
import { useSupplierSelect } from "@/hooks/use-supplier-select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { appliedDateRange, DateRange, toDateRange, writeDateRange } from "./date-range-filter";
import FilterForm from "./filter-form";
import FormAutocomplete from "./form/autocomplete";
import type { AppliedFilter } from "./table-toolbar";

/** The dropdown can't hold an empty value. */
const ALL = "all";

interface Filter extends DateRange {
  supplier: string;
}

/** The labels of the supplier and dates in the URL. */
export const useAppliedSupplierDates = (): AppliedFilter[] => {
  const { searchParams } = useUrlFilters();
  const { options } = useSupplierSelect();
  const supplier = searchParams.get("supplier");

  return [
    ...(supplier
      ? [{ label: `Supplier: ${options.find(({ value }) => value === supplier)?.label ?? "…"}`, keys: ["supplier"] }]
      : []),
    ...appliedDateRange(searchParams),
  ];
};

const SupplierDatesFilter: FC<{ onDone: () => void }> = ({ onDone }) => {
  const { searchParams, applyFilters } = useUrlFilters();
  const suppliers = useSupplierSelect();
  const { control, handleSubmit, setError } = useForm<Filter>({
    defaultValues: { supplier: searchParams.get("supplier") ?? ALL, ...toDateRange(searchParams) },
  });

  const onSubmit = ({ supplier, ...range }: Filter) => {
    const params = new URLSearchParams();
    if (supplier && supplier !== ALL) params.set("supplier", supplier);
    if (!writeDateRange(range, params, setError)) return;
    applyFilters(params);
    onDone();
  };

  return (
    <FilterForm onSubmit={handleSubmit(onSubmit)} onDone={onDone}>
      <FormAutocomplete
        control={control}
        name="supplier"
        label="Supplier"
        placeholder="Select supplier"
        options={[{ value: ALL, label: "All suppliers" }, ...suppliers.options]}
        emptyText={suppliers.emptyText}
      />
      <FormDate control={control} name="startDate" label="Start Date" placeholder="Pick a date" />
      <FormDate control={control} name="endDate" label="End Date" placeholder="Pick a date" />
    </FilterForm>
  );
};

export default SupplierDatesFilter;
