import Title from "@/components/common/title";
import DailyWorkFLowModule from "@/modules/admin/daily-workflow";
import { getDailyWorkflowByDate } from "@/network/external/daily-workflow";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface DailyWorkflowPageProps {
  searchParams: Promise<{ date: string }>;
}

const DailyWorkflowPage: FC<DailyWorkflowPageProps> = async ({
  searchParams,
}) => {
  const { date } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canAdd = canWrite(role, 'daily-workflow');

  const report = await getDailyWorkflowByDate(date);

  return (
    <>
      <Title
        text="All DailyReports"
        buttonText={canAdd ? "Add Report" : undefined}
        url={canAdd ? "/admin/daily-workflow/add" : undefined}
      />
      <DailyWorkFLowModule report={report} canModify={canAdd} />
    </>
  );
};

export default DailyWorkflowPage;
