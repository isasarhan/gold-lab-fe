import Title from "@/components/common/title";
import EditCustomerModule from "@/modules/admin/customers/edit";
import React, { FC } from "react";

export interface EditCustomerPageProps {
  params: Promise<{ id: string }>;
}

const EditCustomerPage: FC<EditCustomerPageProps> = async ({ params }) => {
  const { id } = await params;
  return (
    <>
      <Title text="Edit Customer" goBack={true} />
      <EditCustomerModule key={id} id={id} />
    </>
  );
};

export default EditCustomerPage;
