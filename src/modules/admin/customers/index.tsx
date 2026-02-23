"use client";
import Table from "@/components/common/table";
import { createCustomerColumns } from "@/components/columns/customers-columns";
import { cn } from "@/lib/utils";
import { ICustomer } from "@/types/customer";
import { IPaginatedResponse } from "@/types/pagination";
import React, { FC, useMemo } from "react";

export interface CustomersModuleProps {
  data: IPaginatedResponse<ICustomer>;
  className?: string;
  canModify?: boolean;
}

const CustomersModule: FC<CustomersModuleProps> = ({ data, className, canModify = false }) => {
  const columns = useMemo(() => createCustomerColumns(canModify), [canModify]);

  return (
    <div className={cn("flex flex-col gap-3 pb-7", className)}>
      <Table
        data={data.data}
        columns={columns}
        page={data.page}
        pages={data.pages}
        total={data.total}
      />
    </div>
  );
};

export default CustomersModule;
