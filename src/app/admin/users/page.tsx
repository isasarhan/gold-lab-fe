import Title from "@/components/common/title";
import UsersModule from "@/modules/admin/users";
import { auth } from "@/auth";
import { canRead, canWrite } from "@/lib/permissions";
import { PageSearchParams, userFilters } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";
import { userListOptions } from "@/queries/users";
import React, { FC } from "react";

export interface UsersPageProps {
  searchParams: Promise<PageSearchParams>;
}

const UsersPage: FC<UsersPageProps> = async ({ searchParams }) => {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const role = session?.user?.role;

  return (
    <>
      <Title text="All Users" />
      <Prefetch queries={(http) => (canRead(role, 'users') ? [userListOptions(userFilters(params), http)] : [])}>
        <UsersModule canModify={canWrite(role, 'users')} />
      </Prefetch>
    </>
  );
};

export default UsersPage;
