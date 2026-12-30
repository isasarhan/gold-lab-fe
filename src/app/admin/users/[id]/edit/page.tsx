import Title from "@/components/common/title";
import EditUserModule from "@/modules/admin/users/edit";
import React, { FC } from "react";

export interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

const EditUserPage: FC<EditUserPageProps> = async ({ params }) => {
  const { id } = await params;
  return (
    <>
      <Title text="Edit User" goBack={true} />
      <EditUserModule key={id} id={id} />
    </>
  );
};

export default EditUserPage;
