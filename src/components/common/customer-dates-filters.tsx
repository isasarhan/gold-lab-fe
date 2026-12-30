"use client";
import React, { FC } from "react";
import FormDate from "@/components/common/form/date";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ICustomer } from "@/types/customer";
import FormAutocomplete from "./form/autocomplete";
export interface CustomerDatesfilterProps {
  customers: ICustomer[];
  /** What the customer list says while it's empty, e.g. while loading. */
  emptyText?: string;
  /** See useUrlFilters. */
  shallow?: boolean;
}

interface Filter {
  customer: string;
  startDate: Date;
  endDate: Date;
}
const CustomerDatesfilter: FC<CustomerDatesfilterProps> = ({ customers, emptyText, shallow }) => {
  const { setFilters } = useUrlFilters(shallow);
  const form = useForm<Filter>({
    mode: "onBlur",
  });
  const { handleSubmit } = form;

  const onSubmit = async (data: Filter) => {
    if (!data.customer) {
      toast.error("choose a customer");
      return;
    }
    const params = new URLSearchParams();
    if (data.customer) params.append("customer", data.customer);
    if (data.startDate) {
      params.append("startDate", data.startDate.toISOString());
      params.append("endDate", data.endDate.toISOString());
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
              name="customer"
              label="Customer"
              placeholder="Select customer"
              emptyText={emptyText}
              options={customers.map((customer) => ({
                key: customer._id,
                value: customer._id!,
                label: customer.name,
              }))}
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
              defaultValue={new Date()}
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

export default CustomerDatesfilter;
