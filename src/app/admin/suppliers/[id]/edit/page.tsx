import Title from "@/components/common/title";
import EditSupplierModule from "@/modules/admin/suppliers/edit";

import React, { FC } from "react";

export interface EditSupplierPageProps {
  params: Promise<{ id: string }>;
}

const EditSupplierPage: FC<EditSupplierPageProps> = async ({ params }) => {
  const { id } = await params;
  return (
    <>
      <Title text="Edit Supplier" goBack={true} />
      <EditSupplierModule key={id} id={id} />
    </>
  );
};

export default EditSupplierPage;
