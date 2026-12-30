"use client";
import FormSelect from "@/components/common/form/select";
import { Button } from "@/components/ui/button";
import { months, years } from "@/lib/dates";
import { useEmployeeSelect } from "@/hooks/use-employee-select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface Filter {
  employee: string;
  month?: string;
  year?: string;
}

const AttendenceFilters = () => {
  const { searchParams, setFilters } = useUrlFilters();
  const employees = useEmployeeSelect();
  const form = useForm<Filter>({
    mode: "onBlur",
    defaultValues: {
      employee: searchParams.get("employee") ?? undefined,
      // The API counts months from 1.
      month: searchParams.get("month") ?? `${new Date().getMonth() + 1}`,
      year: searchParams.get("year") ?? `${new Date().getFullYear()}`,
    },
  });
  const { handleSubmit } = form;

  const onSubmit = async (data: Filter) => {
    if (!data.employee) {
      toast.error("choose a employee");
      return;
    }
    const params = new URLSearchParams();
    if (data.employee) params.append("employee", data.employee);
    if (data.month) params.append("month", data.month);
    if (data.year) params.append("year", data.year);

    setFilters(params);
  };

  return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center gap-3 pe-8">
          <FormSelect
            control={form.control}
            name="employee"
            label="Employee"
            placeholder={employees.emptyText ?? "Select employee"}
            options={employees.options}
          />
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

          <FormSelect
            control={form.control}
            name="month"
            label="Month"
            placeholder="Select month"
            options={months.map((month, index) => ({ label: month, value: `${index + 1}` }))}
          />

          <Button className="mt-3" type="submit">
            View Attendence
          </Button>
        </div>
      </form>
  );
};

export default AttendenceFilters;
