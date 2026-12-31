"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createUserColumns } from "@/components/columns/users-columns";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { userFilters } from "@/queries/filters";
import { useDeleteUser, userListOptions, useUpdateUser } from "@/queries/users";
import { IUser } from "@/types/user";

export interface UsersModuleProps {
  canModify?: boolean;
}

const viewUrl = (user: IUser) => `/admin/users/${user._id}`;

const UsersModule: FC<UsersModuleProps> = ({ canModify = false }) => {
  const router = useRouter();
  const getErrorMessage = useErrorMessage();
  const { searchParams } = useUrlFilters();
  const query = useQuery(userListOptions(userFilters(searchParams)));
  const { mutateAsync: updateUser } = useUpdateUser();
  const { mutateAsync: deleteUser } = useDeleteUser();
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [deleting, setDeleting] = useState<IUser | null>(null);

  const handleChangeApproval = async (user: IUser) => {
    try {
      await updateUser({ id: user._id, user: { isApproved: !user.isApproved } });
      toast.success("updated!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  const columns = useMemo(
    () =>
      createUserColumns(
        {
          view: { href: viewUrl },
          edit: canModify ? { href: (user) => `${viewUrl(user)}/edit` } : undefined,
          delete: canModify ? setDeleting : undefined,
        },
        canModify ? handleChangeApproval : undefined,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar search="user" />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} />}>
        {(list) => (
          <Table data={list} columns={columns} isUpdating={query.isPlaceholderData} onRowClick={(user) => router.push(viewUrl(user))} />
        )}
      </QueryContent>
      {deleting && (
        <ConfirmDeleteDialog
          title="Delete this user?"
          description={`${deleting.username} (${deleting.email}) won't be able to sign in anymore. This can't be undone.`}
          onConfirm={async () => {
            await deleteUser(deleting._id);
            toast.success("User deleted successfully!");
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default UsersModule;
