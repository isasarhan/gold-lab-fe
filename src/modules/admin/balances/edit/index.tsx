"use client";
import { Card } from "@/components/ui/card";
import { IBalance } from "@/types/balance";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { FC } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import BalanceForm from "@/components/form/BalanceForm";
import {
  BalanceValues,
  creatBalanceSchema,
} from "@/components/form/BalanceForm/validation";
import { updateBalance } from "@/network/external/balances";
import { logger } from "@/lib/logging";

export interface EditBalanceModuleProps {
  balance: IBalance;
}

const EditBalanceModule: FC<EditBalanceModuleProps> = ({ balance }) => {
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
      await updateBalance(balance._id!, {
        customer: balance.customer._id,
        gold: data.gold,
        cash: data.cash,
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
      />
    </Card>
  );
};

export default EditBalanceModule;
