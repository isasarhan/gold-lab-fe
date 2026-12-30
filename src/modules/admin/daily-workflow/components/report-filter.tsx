"use client";
import React, { FC } from "react";
import FormDate from "@/components/common/form/date";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useForm } from "react-hook-form";

export interface DailyReportFilterProps {
  /** The day being shown, as an ISO date. */
  date: string;
}

interface Filter {
  date: Date;
}
const DailyReportFilter: FC<DailyReportFilterProps> = ({ date }) => {
  const { setFilters } = useUrlFilters();
  const form = useForm<Filter>({
    mode: "onBlur",
    defaultValues: { date: new Date(date) },
  });
  const { handleSubmit, setError } = form;

  const onSubmit = (data: Filter) => {
    // A half-typed date is still text.
    if (!(data.date instanceof Date)) return setError("date", { message: "Enter a full date (dd/mm/yyyy)" });
    setFilters(new URLSearchParams({ date: data.date.toISOString() }));
  };

  return (
    <Card className="p-5">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-3 w-full md:flex-row">
          <div className="flex-1">
            <FormDate
              control={form.control}
              name="date"
              label="Report Date"
              placeholder="Pick a date"
            />
          </div>
          <div className="flex-1 flex flex-col justify-end">
            <Button type="submit">View</Button>
          </div>
        </div>
      </form>
    </Card>
  );
};

export default DailyReportFilter;
