"use client";
import React, { FC } from "react";
import FormDate from "@/components/common/form/date";
import FormEmployeePicker from "@/components/common/form/employee-picker";
import FormSelect from "@/components/common/form/select";
import { formatRange } from "@/components/common/date-range-filter";
import FilterForm from "@/components/common/filter-form";
import type { AppliedFilter } from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { fromDay, monthRange, months, toDay, years } from "@/lib/dates";
import { salaryFilters } from "@/queries/filters";
import { format, isValid } from "date-fns";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { employeeOptions } from "@/queries/employees";

interface Filter {
  employee?: string;
  period: "month" | "range";
  year: string;
  /** 0 is January. */
  month: string;
  startDate: Date | string | null;
  endDate: Date | string | null;
}

/** The URL only has the two dates: a range that is exactly one month shows as that month. */
const toFilter = (params: URLSearchParams): Filter => {
  const { employee, startDate, endDate } = salaryFilters(params);
  const [start, end] = [startDate, endDate].map((day) => (isValid(fromDay(day)) ? fromDay(day) : null));
  const month = start && monthRange(start);
  const isMonth = !!month && month.startDate === startDate && month.endDate === endDate && years.includes(start.getFullYear());
  const shown = start && years.includes(start.getFullYear()) ? start : new Date();

  return {
    employee,
    period: isMonth ? "month" : "range",
    year: `${shown.getFullYear()}`,
    month: `${shown.getMonth()}`,
    startDate: start,
    endDate: end,
  };
};

/** The labels of the filters in the URL, and of the current month without any. */
export const useAppliedSalaryFilters = (): AppliedFilter[] => {
  const { searchParams } = useUrlFilters();
  const { employee, period, startDate, endDate } = toFilter(searchParams);
  const { data } = useQuery({ ...employeeOptions(employee ?? ""), enabled: !!employee });
  const [start, end] = [startDate, endDate] as (Date | null)[];
  const dates = !start || !end ? "…" : period === "month" ? format(start, "MMMM yyyy") : formatRange(start, end);
  const dateKeys = ["startDate", "endDate"].filter((key) => searchParams.has(key));

  return [
    { label: dates, keys: dateKeys.length ? dateKeys : undefined },
    ...(employee ? [{ label: `Employee: ${data?.name ?? "…"}`, keys: ["employee"] }] : []),
  ];
};

const PaymentsFilter: FC<{ onDone: () => void }> = ({ onDone }) => {
  const { searchParams, applyFilters } = useUrlFilters();
  const { control, handleSubmit, setError, watch } = useForm<Filter>({ defaultValues: toFilter(searchParams) });
  const isMonth = watch("period") === "month";

  const onSubmit = ({ employee, period, year, month, startDate, endDate }: Filter) => {
    let range;
    if (period === "month") {
      range = monthRange(new Date(Number(year), Number(month), 1));
    } else {
      // A half-typed date is still text.
      if (!(startDate instanceof Date)) return setError("startDate", { message: "Enter a full date (dd/mm/yyyy)" });
      if (!(endDate instanceof Date)) return setError("endDate", { message: "Enter a full date (dd/mm/yyyy)" });
      range = { startDate: toDay(startDate), endDate: toDay(endDate) };
      if (range.startDate > range.endDate) return setError("endDate", { message: "Must be on or after the start date" });
    }
    applyFilters(new URLSearchParams({ ...(employee && { employee }), ...range }));
    onDone();
  };

  return (
    <FilterForm onSubmit={handleSubmit(onSubmit)} onDone={onDone}>
      <FormEmployeePicker
        control={control}
        name="employee"
        label="Employee"
        placeholder="All employees"
        clearText="All employees"
      />
      <FormSelect
        control={control}
        name="period"
        label="Period"
        placeholder="Select period"
        options={[
          { value: "month", label: "Monthly" },
          { value: "range", label: "From – To" },
        ]}
      />
      {isMonth ? (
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
      ) : (
        <>
          <FormDate control={control} name="startDate" label="Start Date" placeholder="Pick a date" />
          <FormDate control={control} name="endDate" label="End Date" placeholder="Pick a date" />
        </>
      )}
    </FilterForm>
  );
};

export default PaymentsFilter;
