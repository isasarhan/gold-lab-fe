"use client";
import React, { FC } from "react";
import FormSelect from "@/components/common/form/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { salaryFilters } from "@/queries/filters";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { MonthEnum, years } from "@/lib/dates";

export interface ReportsFilterProps {}
interface Filter {
  year: string;
  month: string;
}
const ReportsFilter: FC<ReportsFilterProps> = () => {
  const { searchParams, setFilters } = useUrlFilters();
  const form = useForm<Filter>({
    mode: "onBlur",
    defaultValues: salaryFilters(searchParams),
  });
  const { handleSubmit } = form;

  const onSubmit = async (data: Filter) => {
    const params = new URLSearchParams();
    if (data.month && data.year) {
      params.append("year", data.year);
      params.append("month", data.month);
    } else {
      toast.error("choose a year and month!");
      return;
    }
    setFilters(params);
  };

  return (
    <Card className="p-5">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-3 w-full md:flex-row">
          <div className="flex-1">
            <FormSelect
              control={form.control}
              name="year"
              label="Year"
              placeholder="Select year"
              options={years.map((year) => ({
                key: `${year}`,
                value: `${year}`,
                label: `${year}`,
              }))}
            />
          </div>
          <div className="flex-1">
            <FormSelect
              control={form.control}
              name="month"
              label="Month"
              placeholder="Select month"
              options={Object.values(MonthEnum).map((month) => ({
                label: month,
                value: month,
              }))}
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

export default ReportsFilter;
