"use client";
import React, { FC } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import FormTextArea from "@/components/common/form/textarea";
import { EMPTY, number } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import { factoryLinesOptions, useAddBroken } from "@/queries/factory";
import { COUNTED_FORMS, IFactorySection, IGoldBalance } from "@/types/factory";
import { useHolderText } from "../components/gold-text";

const createBrokenSchema = (held: number) =>
  z.object({
    line: z.string().min(1),
    form: z.string().min(1),
    count: number(z.number().int().min(1).max(held)),
    reason: z.string().trim().min(1).max(500),
  });
type BrokenValues = z.output<ReturnType<typeof createBrokenSchema>>;

export interface BrokenDialogProps {
  section: IFactorySection;
  balance: IGoldBalance;
  onClose: () => void;
}

/** Takes broken pieces out of the count. Their weight stays with the holder. */
const BrokenDialog: FC<BrokenDialogProps> = ({ section, balance, onClose }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const holderText = useHolderText();
  const getErrorMessage = useErrorMessage();
  const { idFor } = useRequestId();
  const { mutateAsync: addBroken, isPending } = useAddBroken();
  const { data: lines = [] } = useQuery(factoryLinesOptions());
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(createBrokenSchema(balance.count)),
    defaultValues: { line: section.lines[0], form: "rings", count: EMPTY, reason: "" },
  });

  const onSubmit = async (values: BrokenValues) => {
    const content = {
      ...values,
      holder: { section: section.code, ...(balance.employee && { employee: balance.employee._id }) },
      karatGroup: balance.karatGroup,
    };
    try {
      await addBroken({ ...content, requestId: idFor(content) });
      toast.success(t("broken.saved"));
      onClose();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("broken.title")}</DialogTitle>
          <DialogDescription>
            {t("broken.hint", { holder: holderText(balance), count: balance.count, karat: `\u2066${balance.karatGroup}\u2069` })}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-3">
            <FormSelect
              control={control}
              name="line"
              label={t("fields.line")}
              placeholder={t("fields.line")}
              options={lines.filter(({ code }) => section.lines.includes(code)).map(({ code }) => ({ value: code, label: name("lines", code) }))}
            />
            <FormSelect
              control={control}
              name="form"
              label={t("fields.form")}
              placeholder={t("fields.form")}
              options={COUNTED_FORMS.map((code) => ({ value: code, label: name("forms", code) }))}
            />
            <FormInput control={control} name="count" label={t("fields.count")} placeholder="0" inputMode="numeric" dir="auto" />
          </div>
          <FormTextArea control={control} name="reason" label={t("closing.reason")} placeholder={t("broken.reasonHint")} />
          <DialogFooter>
            <Button type="submit" loading={isPending}>{t("broken.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BrokenDialog;
