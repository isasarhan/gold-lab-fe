"use client";
import React, { FC } from "react";
import { format, isValid } from "date-fns";
import { useForm } from "react-hook-form";
import FormAutocomplete from "@/components/common/form/autocomplete";
import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import { formatRange } from "@/components/common/date-range-filter";
import FilterForm from "@/components/common/filter-form";
import type { AppliedFilter } from "@/components/common/table-toolbar";
import { useExpenseCategorySelect } from "@/hooks/use-expense-category-select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { fromDay, monthRange, months, toDay, years } from "@/lib/dates";
import { expenseFilters } from "@/queries/filters";
import { EXPENSE_TYPE_LABELS, ExpenseType } from "@/types/expense";

/** The dropdowns can't hold an empty value. */
const ALL = "all";

interface Filter {
  category: string;
  type: string;
  period: "month" | "range" | "all";
  year: string;
  /** 0 is January. */
  month: string;
  startDate: Date | string | null;
  endDate: Date | string | null;
}

/** The URL only has the two dates: a range that is exactly one month shows as that month. */
const toFilter = (params: URLSearchParams): Filter => {
  const { category, type, startDate, endDate } = expenseFilters(params);
  const [start, end] = [startDate, endDate].map((day) => (day && isValid(fromDay(day)) ? fromDay(day) : null));
  const month = start && monthRange(start);
  const isMonth = !!month && month.startDate === startDate && month.endDate === endDate && years.includes(start.getFullYear());
  const shown = start && years.includes(start.getFullYear()) ? start : new Date();

  return {
    category: category ?? ALL,
    type: type ?? ALL,
    period: !startDate ? "all" : isMonth ? "month" : "range",
    year: `${shown.getFullYear()}`,
    month: `${shown.getMonth()}`,
    startDate: start,
    endDate: end,
  };
};

/** The labels of the filters in the URL, and of the dates used without any. */
export const useAppliedExpenseFilters = (): AppliedFilter[] => {
  const { searchParams } = useUrlFilters();
  const categories = useExpenseCategorySelect();
  const { category, type, period, startDate, endDate } = toFilter(searchParams);
  const [start, end] = [startDate, endDate] as (Date | null)[];
  const dates = period === "all" || !start || !end ? "All dates" : period === "month" ? format(start, "MMMM yyyy") : formatRange(start, end);
  const dateKeys = ["startDate", "endDate", "period"].filter((key) => searchParams.has(key));

  return [
    { label: dates, keys: dateKeys.length ? dateKeys : undefined },
    ...(category !== ALL
      ? [{ label: `Category: ${categories.options.find(({ value }) => value === category)?.label ?? "…"}`, keys: ["category"] }]
      : []),
    ...(type !== ALL ? [{ label: `Type: ${EXPENSE_TYPE_LABELS[type as ExpenseType] ?? type}`, keys: ["type"] }] : []),
  ];
};

const ExpensesFilter: FC<{ onDone: () => void }> = ({ onDone }) => {
  const { searchParams, applyFilters } = useUrlFilters();
  const categories = useExpenseCategorySelect();
  const { control, handleSubmit, setError, watch } = useForm<Filter>({ defaultValues: toFilter(searchParams) });
  const period = watch("period");

  const onSubmit = ({ category, type, period, year, month, startDate, endDate }: Filter) => {
    let dates: Record<string, string> = { period: "all" };
    if (period === "month") {
      dates = monthRange(new Date(Number(year), Number(month), 1));
    } else if (period === "range") {
      // A half-typed date is still text.
      if (!(startDate instanceof Date)) return setError("startDate", { message: "Enter a full date (dd/mm/yyyy)" });
      if (!(endDate instanceof Date)) return setError("endDate", { message: "Enter a full date (dd/mm/yyyy)" });
      dates = { startDate: toDay(startDate), endDate: toDay(endDate) };
      if (dates.startDate > dates.endDate) return setError("endDate", { message: "Must be on or after the start date" });
    }
    applyFilters(
      new URLSearchParams({
        ...(category && category !== ALL && { category }),
        ...(type !== ALL && { type }),
        ...dates,
      }),
    );
    onDone();
  };

  return (
    <FilterForm onSubmit={handleSubmit(onSubmit)} onDone={onDone}>
      <FormAutocomplete
        control={control}
        name="category"
        label="Category"
        placeholder="Select category"
        options={[{ value: ALL, label: "All categories" }, ...categories.options]}
        emptyText={categories.emptyText}
      />
      <FormSelect
        control={control}
        name="type"
        label="Type"
        placeholder="Select type"
        options={[
          { value: ALL, label: "All types" },
          ...Object.values(ExpenseType).map((type) => ({ value: type, label: EXPENSE_TYPE_LABELS[type] })),
        ]}
      />
      <FormSelect
        control={control}
        name="period"
        label="Period"
        placeholder="Select period"
        options={[
          { value: "month", label: "Monthly" },
          { value: "range", label: "From – To" },
          { value: "all", label: "All dates" },
        ]}
      />
      {period === "month" && (
        <>
          <FormSelect
            control={control}
            name="year"
            label="Year"
            placeholder="Select year"
            options={years.map((year) => ({ value: `${year}`, label: `${year}` }))}
          />
          <FormSelect
            control={control}
            name="month"
            label="Month"
            placeholder="Select month"
            options={months.map((month, index) => ({ value: `${index}`, label: month }))}
          />
        </>
      )}
      {period === "range" && (
        <>
          <FormDate control={control} name="startDate" label="Start Date" placeholder="Pick a date" />
          <FormDate control={control} name="endDate" label="End Date" placeholder="Pick a date" />
        </>
      )}
    </FilterForm>
  );
};

export default ExpensesFilter;
