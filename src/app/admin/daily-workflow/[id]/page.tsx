import ViewDailyWorkflowModule from "@/modules/admin/daily-workflow/view";
import Title from "@/components/common/title";
import React, { FC } from "react";
export interface ViewDailyWorkflowPageProps {
  params: Promise<{ id: string }>;
}

const ViewDailyWorkflowPage: FC<ViewDailyWorkflowPageProps> = async ({
  params,
}) => {
  const { id } = await params;
  return (
    <>
      <Title text="Daily Report" goBack={true} />
      <ViewDailyWorkflowModule key={id} id={id} />
    </>
  );
};

export default ViewDailyWorkflowPage;
