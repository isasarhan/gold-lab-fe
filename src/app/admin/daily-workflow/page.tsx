import Title from "@/components/common/title";
import DailyWorkFLowModule from "@/modules/admin/daily-workflow";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import { dailyReportOptions } from "@/queries/daily-reports";
import Prefetch from "@/queries/prefetch";
import React, { FC } from "react";

export interface DailyWorkflowPageProps {
  searchParams: Promise<{ date?: string }>;
}

const DailyWorkflowPage: FC<DailyWorkflowPageProps> = async ({ searchParams }) => {
  const [{ date }, session] = await Promise.all([searchParams, auth()]);
  const canAdd = canWrite(session?.user?.role, 'daily-workflow');

  return (
    <>
      <Title
        text="All DailyReports"
        buttonText={canAdd ? "Add Report" : undefined}
        url={canAdd ? "/admin/daily-workflow/add" : undefined}
      />
      {/* Without a date the browser asks for today: the server may be in another time zone. */}
      <Prefetch queries={(http) => (typeof date === "string" ? [dailyReportOptions(date, http)] : [])}>
        <DailyWorkFLowModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default DailyWorkflowPage;
