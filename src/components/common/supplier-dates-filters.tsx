"use client";
import React, { useEffect } from "react";
import FormDate from "@/components/common/form/date";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSupplierSelect } from "@/hooks/use-supplier-select";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { endOfDay } from "date-fns";
import { useForm } from "react-hook-form";
import FormAutocomplete from "./form/autocomplete";

interface Filter {
  supplier: string;
  startDate: Date;
  endDate: Date;
}

const toFilter = (supplier: string | null, startDate: string | null, endDate: string | null): Partial<Filter> => ({
  supplier: supplier ?? undefined,
  startDate: startDate ? new Date(startDate) : undefined,
  endDate: endDate ? new Date(endDate) : new Date(),
});

const SupplierDatesfilter = () => {
  const { searchParams, setFilters } = useUrlFilters();
  const suppliers = useSupplierSelect();
  const supplier = searchParams.get("supplier");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const form = useForm<Filter>({
    mode: "onBlur",
    defaultValues: toFilter(supplier, startDate, endDate),
  });
  const { handleSubmit, reset, setError } = form;

  // Follow the URL, e.g. when going back or after a reload.
  useEffect(() => {
    reset(toFilter(supplier, startDate, endDate));
  }, [supplier, startDate, endDate, reset]);

  const onSubmit = (data: Filter) => {
    const params = new URLSearchParams();
    if (data.supplier) params.append("supplier", data.supplier);
    if (data.startDate) {
      // A half-typed date is still text.
      for (const name of ["startDate", "endDate"] as const) {
        if (!(data[name] instanceof Date)) return setError(name, { message: "Enter a full date (dd/mm/yyyy)" });
      }
      params.append("startDate", data.startDate.toISOString());
      // The picked day is included, up to its last moment.
      params.append("endDate", endOfDay(data.endDate).toISOString());
    }
    setFilters(params);
  };

  return (
    <Card className="p-5">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-3 w-full md:flex-row">
          <div className="flex-1">
            <FormAutocomplete
              control={form.control}
              name="supplier"
              label="supplier"
              placeholder="Select supplier"
              options={suppliers.options}
              emptyText={suppliers.emptyText}
            />
          </div>
          <div className="flex-1">
            <FormDate
              control={form.control}
              name="startDate"
              label="Start Date"
              placeholder="Pick a date"
            />
          </div>
          <div className="flex-1">
            <FormDate
              control={form.control}
              name="endDate"
              label="End Date"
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

export default SupplierDatesfilter;
