"use client";
import Table from "@/components/common/table";
import { createUserColumns } from "@/components/columns/users-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { userFilters } from "@/queries/filters";
import { useDeleteUser, userListOptions, useUpdateUser } from "@/queries/users";
import { IUser } from "@/types/user";
import { useQuery } from "@tanstack/react-query";
import React, { FC, useMemo } from "react";
import { toast } from "sonner";

export interface UsersModuleProps {
  canModify?: boolean;
}

const UsersModule: FC<UsersModuleProps> = ({ canModify = false }) => {
  const getErrorMessage = useErrorMessage();
  const { searchParams } = useUrlFilters();
  const { mutateAsync: updateUser } = useUpdateUser();
  const { mutateAsync: deleteUser } = useDeleteUser();
  const query = useQuery(userListOptions(userFilters(searchParams)));

  const handleChangePublicity = async (user: IUser) => {
    try {
      await updateUser({ id: user._id, user: { isApproved: !user.isApproved } });
      toast.success("updated!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const handleDelete = async (index: number, value: IUser) => {
    try {
      await deleteUser(value._id);
      toast.success("user deleted!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const columns = useMemo(
    () => createUserColumns(handleChangePublicity, handleDelete, canModify),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} />}>
        {(users) => <Table data={users} columns={columns} isUpdating={query.isPlaceholderData} />}
      </QueryContent>
    </div>
  );
};

export default UsersModule;
