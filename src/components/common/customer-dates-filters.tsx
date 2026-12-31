"use client";
import React, { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import FormDate from "@/components/common/form/date";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { customerOptions } from "@/queries/customers";
import { appliedDateRange, DateRange, toDateRange, writeDateRange } from "./date-range-filter";
import FilterForm from "./filter-form";
import FormCustomerPicker from "./form/customer-picker";
import type { AppliedFilter } from "./table-toolbar";

interface Filter extends DateRange {
  customer?: string;
}

/** The labels of the customer and dates in the URL. */
export const useAppliedCustomerDates = (): AppliedFilter[] => {
  const { searchParams } = useUrlFilters();
  const customer = searchParams.get("customer");
  const { data } = useQuery({ ...customerOptions(customer ?? ""), enabled: !!customer });

  return [
    ...(customer ? [{ label: `Customer: ${data?.name ?? "…"}`, keys: ["customer"] }] : []),
    ...appliedDateRange(searchParams),
  ];
};

const CustomerDatesFilter: FC<{ onDone: () => void }> = ({ onDone }) => {
  const { searchParams, applyFilters } = useUrlFilters();
  const { control, handleSubmit, setError } = useForm<Filter>({
    defaultValues: { customer: searchParams.get("customer") ?? undefined, ...toDateRange(searchParams) },
  });

  const onSubmit = ({ customer, ...range }: Filter) => {
    const params = new URLSearchParams();
    if (customer) params.set("customer", customer);
    if (!writeDateRange(range, params, setError)) return;
    applyFilters(params);
    onDone();
  };

  return (
    <FilterForm onSubmit={handleSubmit(onSubmit)} onDone={onDone}>
      <FormCustomerPicker
        control={control}
        name="customer"
        label="Customer"
        placeholder="All customers"
        clearText="All customers"
      />
      <FormDate control={control} name="startDate" label="Start Date" placeholder="Pick a date" />
      <FormDate control={control} name="endDate" label="End Date" placeholder="Pick a date" />
    </FilterForm>
  );
};

export default CustomerDatesFilter;
