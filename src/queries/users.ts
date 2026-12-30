import type { AxiosInstance } from "axios";
import { keepPreviousData, queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { addUser, deleteUser, getAllUsers, getUserById, updateUser } from "@/network/external/users";
import { IUser } from "@/types/user";
import { editFormOptions, useRefreshAfterSave } from "./helpers";
import { queryRoots } from "./keys";
import { orNotFound } from "./or-not-found";

const userKeys = {
  detail: (id: string) => [...queryRoots.users, "detail", id] as const,
};

const fetchUser = async (id: string, http?: AxiosInstance): Promise<IUser> =>
  orNotFound(await getUserById(id, http), "User");

export const userListOptions = (filters: { searchTerm?: string }, http?: AxiosInstance) =>
  queryOptions({
    queryKey: [...queryRoots.users, "list", filters],
    queryFn: (): Promise<IUser[]> => getAllUsers(filters, http),
    placeholderData: keepPreviousData,
  });

export const userOptions = (id: string, http?: AxiosInstance) =>
  queryOptions({ queryKey: userKeys.detail(id), queryFn: () => fetchUser(id, http) });

export const userEditOptions = (id: string) => editFormOptions([...queryRoots.users, id], () => fetchUser(id));

const useRefreshUsers = () => useRefreshAfterSave(["users"]);

export const useAddUser = () => {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: (user: Partial<IUser>) => addUser(user), onSuccess: refresh });
};

export const useUpdateUser = () => {
  const refresh = useRefreshUsers();
  return useMutation({
    mutationFn: ({ id, user }: { id: string; user: Partial<IUser> }) => updateUser(id, user),
    onSuccess: refresh,
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const refresh = useRefreshUsers();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: userKeys.detail(id) });
      refresh();
    },
  });
};
