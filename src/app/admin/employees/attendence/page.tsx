import AttendenceModule from "@/modules/admin/employee/attendence";
import { attendanceOptions } from "@/queries/attendances";
import { employeeOptions, employeePickerOptions } from "@/queries/employees";
import { attendanceFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import Title from "@/components/common/title";
import React, { FC } from "react";

export interface AttendencePageProps {
  searchParams: Promise<PageSearchParams>;
}

const AttendencePage: FC<AttendencePageProps> = async ({ searchParams }) => {
  const filters = attendanceFilters(await searchParams);

  return (
    <>
      <Title text="Attendance" />
      <Prefetch
        queries={(http) => [
          employeePickerOptions("", http),
          ...(filters.employee ? [employeeOptions(filters.employee, http)] : []),
          attendanceOptions(filters, http),
        ]}
      >
        <AttendenceModule />
      </Prefetch>
    </>
  );
};

export default AttendencePage;
