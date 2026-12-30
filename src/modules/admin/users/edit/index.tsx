"use client";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { userEditOptions, useUpdateUser } from "@/queries/users";
import { IUser, Role } from "@/types/user";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";

export interface EditUserModuleProps {
  id: string;
}

const EditUserModule: FC<EditUserModuleProps> = ({ id }) => {
  const query = useQuery(userEditOptions(id));

  return (
    <QueryContent query={query} skeleton={<FormSkeleton stacked cards={[3]} />}>
      {(user) => <EditUserForm user={user} />}
    </QueryContent>
  );
};

const EditUserForm: FC<{ user: IUser }> = ({ user }) => {
  const { mutateAsync: updateUser, isPending } = useUpdateUser();
  const getErrorMessage = useErrorMessage();
  const form = useForm({
    mode: "onBlur",
    defaultValues: { ...user },
  });
  const { handleSubmit } = form;

  const onSubmit = async (data: any) => {
    try {
      const { role, email, name, phone, username } = data;
      await updateUser({ id: user._id, user: { role, email, name, phone, username } });
      toast.success("User updated successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-3">
          <div className="flex gap-4 items-center w-full ">
            <FormSelect
              control={form.control}
              name="role"
              label="Role"
              placeholder="Select Role"
              options={Object.values(Role).map((type) => ({
                label: type,
                value: type,
              }))}
            />
            <FormInput
              control={form.control}
              name="username"
              label="User Name"
              placeholder="Enter user name"
            />
          </div>
          <div className="flex flex-col lg:flex-row items-center w-full gap-4 ">
            <FormInput
              control={form.control}
              name="name"
              label="Full Name"
              placeholder="Enter user first name"
            />
          </div>
          <div className="flex flex-col lg:flex-row items-center w-full gap-4">
            <FormInput
              control={form.control}
              name="phone"
              label="Phone"
              placeholder="Enter phone"
            />

            <FormInput
              control={form.control}
              name="email"
              label="Email"
              placeholder="Enter email"
            />
          </div>
          <Button type="submit" className="w-full" loading={isPending}>
            Edit
          </Button>
        </CardContent>
      </form>
    </Card>
  );
};

export default EditUserModule;
