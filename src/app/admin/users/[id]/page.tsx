import ViewUserModule from "@/modules/admin/users/view";
import Title from "@/components/common/title";
import { auth } from "@/auth";
import { canRead } from "@/lib/permissions";
import Prefetch from "@/queries/prefetch";
import { userOptions } from "@/queries/users";
import React from "react";

const UserPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const [{ id }, session] = await Promise.all([params, auth()]);

  return (
    <>
      <Title text="User Details" goBack={true} />
      <Prefetch queries={(http) => (canRead(session?.user?.role, 'users') ? [userOptions(id, http)] : [])}>
        <ViewUserModule key={id} id={id} />
      </Prefetch>
    </>
  );
};

export default UserPage;
