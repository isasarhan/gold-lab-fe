"use client";

import FormDate from "@/components/common/form/date";
import FormSelect from "@/components/common/form/select";
import { Button } from "@/components/ui/button";
import { months, years } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useUrlFilters } from "@/hooks/use-url-filters";
import React, { FC } from "react";
import { endOfDay } from "date-fns";
import { useForm } from "react-hook-form";

export interface CustomerAnalyticsFilterProps {
  className?: string;
}

interface Filter {
  year: string;
  month?: string;
  startDate?: Date;
  endDate?: Date;
}

const CustomerAnalyticsFilter: FC<CustomerAnalyticsFilterProps> = ({ className }) => {
  const { searchParams, setFilters } = useUrlFilters();

  const form = useForm<Filter>({
    mode: "onBlur",
    defaultValues: {
      year: searchParams.get("year") ?? `${new Date().getFullYear()}`,
      month: searchParams.get("month") ?? undefined,
      startDate: searchParams.get("startDate")
        ? new Date(searchParams.get("startDate")!)
        : undefined,
      endDate: searchParams.get("endDate")
        ? new Date(searchParams.get("endDate")!)
        : undefined,
    },
  });
  const { handleSubmit } = form;

  const onSubmit = (data: Filter) => {
    const params = new URLSearchParams();
    if (data.year) params.append("year", data.year);
    if (data.month) params.append("month", data.month);
    if (data.startDate instanceof Date && data.endDate instanceof Date) {
      params.append("startDate", data.startDate.toISOString());
      // The picked day is included, up to its last moment.
      params.append("endDate", endOfDay(data.endDate).toISOString());
    }
    setFilters(params);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={cn(className)}>
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <FormSelect
          control={form.control}
          name="year"
          label="Year"
          placeholder="Select year"
          options={years.map((year) => ({ label: `${year}`, value: `${year}` }))}
        />
        <FormSelect
          control={form.control}
          name="month"
          label="Month"
          placeholder="All year"
          options={months.map((month, index) => ({
            label: month,
            value: `${index + 1}`,
          }))}
        />
        <FormDate
          control={form.control}
          name="startDate"
          label="From"
          placeholder="Pick a date"
        />
        <FormDate
          control={form.control}
          name="endDate"
          label="To"
          placeholder="Pick a date"
        />
        <Button type="submit">View</Button>
      </div>
    </form>
  );
};

export default CustomerAnalyticsFilter;
