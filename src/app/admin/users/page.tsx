import Title from "@/components/common/title";
import UsersModule from "@/modules/admin/users";
import { getAllUsers } from "@/network/external/users";
import { auth } from "@/auth";
import { canWrite } from "@/lib/permissions";
import React, { FC } from "react";

export interface UsersPageProps {
  searchParams: Promise<{ query: string }>;
}

const UsersPage: FC<UsersPageProps> = async ({ searchParams }) => {
  const { query } = await searchParams;

  const session = await auth();
  const role = session?.user?.role;
  const canModify = canWrite(role, 'users');

  const data = await getAllUsers({ searchTerm: query });

  return (
    <>
      <Title text="All Users" />
      <UsersModule users={data} canModify={canModify} />
    </>
  );
};

export default UsersPage;
