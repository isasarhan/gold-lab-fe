import Title from "@/components/common/title";
import EditEmployeeModule from "@/modules/admin/employee/edit";

import React, { FC } from "react";

export interface EditEmployeePageProps {
  params: Promise<{ id: string }>;
}

const EditEmployeePage: FC<EditEmployeePageProps> = async ({ params }) => {
  const { id } = await params;

  return (
    <>
      <Title text="Edit Employee" goBack={true} />
      <EditEmployeeModule key={id} id={id} />
    </>
  );
};

export default EditEmployeePage;
