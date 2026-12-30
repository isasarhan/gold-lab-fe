import EditBalanceModule from "@/modules/admin/balances/edit";
import React, { FC } from "react";

export interface EditBalancePageProps {
  params: Promise<{ id: string }>;
}

const EditBalancePage: FC<EditBalancePageProps> = async ({ params }) => {
  const { id } = await params;

  return <EditBalanceModule key={id} id={id} />;
};

export default EditBalancePage;
