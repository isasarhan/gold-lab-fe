"use client";
import { Card } from "@/components/ui/card";
import { IBalance } from "@/types/balance";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import BalanceForm from "@/components/form/BalanceForm";
import {
  BalanceValues,
  creatBalanceSchema,
} from "@/components/form/BalanceForm/validation";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import Title from "@/components/common/title";
import { balanceEditOptions, useUpdateBalance } from "@/queries/balances";
import { logger } from "@/lib/logging";

export interface EditBalanceModuleProps {
  id: string;
}

const EditBalanceModule: FC<EditBalanceModuleProps> = ({ id }) => {
  const query = useQuery(balanceEditOptions(id));
  const customer = query.data?.customer?.name;

  return (
    <>
      <Title text={customer ? `Edit Balance for ${customer}` : "Edit Balance"} goBack={true} />
      <QueryContent query={query} skeleton={<FormSkeleton stacked cards={[2]} />}>
        {(balance) => <EditBalanceForm balance={balance} />}
      </QueryContent>
    </>
  );
};

const EditBalanceForm: FC<{ balance: IBalance }> = ({ balance }) => {
  const { mutateAsync: updateBalance, isPending } = useUpdateBalance();
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const balanceForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(creatBalanceSchema()),
    defaultValues: {
      ...balance,
    },
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: BalanceValues) => {
    try {
      await updateBalance({
        id: balance._id,
        balance: { customer: balance.customer._id!, gold: data.gold, cash: data.cash },
      });
      toast.success("Balance updated successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };
  return (
    <Card>
      <BalanceForm
        onSubmit={handleSubmit}
        form={balanceForm}
        onError={handleError}
        isLoading={isPending}
      />
    </Card>
  );
};

export default EditBalanceModule;
