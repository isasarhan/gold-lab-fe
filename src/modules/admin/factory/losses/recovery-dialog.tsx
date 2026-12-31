"use client";
import React, { FC } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { EMPTY, goldFields } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import { useAddRecovery } from "@/queries/factory";
import { Karat } from "@/types/invoice";
import WithSetup, { FactorySetup } from "../components/with-setup";

const createRecoverySchema = () => {
  const { line, weight, karatGroup, karat, note } = goldFields;
  return z.object({ section: z.string().min(1), line, weight, karatGroup, karat, note });
};
type RecoveryValues = z.output<ReturnType<typeof createRecoverySchema>>;

const RecoveryForm: FC<FactorySetup & { onClose: () => void }> = ({ lines, sections, settings, onClose }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const getErrorMessage = useErrorMessage();
  const { idFor } = useRequestId();
  const { mutateAsync: addRecovery, isPending } = useAddRecovery();
  const { control, handleSubmit, watch } = useForm({
    resolver: zodResolver(createRecoverySchema()),
    defaultValues: { section: "", line: "wedding", weight: EMPTY, karatGroup: Karat.K24, karat: EMPTY, note: "" },
  });
  const [line, karatGroup] = watch(["line", "karatGroup"]);
  const usualKarat = settings.karatRanges.find(({ group }) => group === karatGroup)?.defaultKarat;

  const onSubmit = async ({ note, karat, ...values }: RecoveryValues) => {
    const content = { ...values, ...(karat && { karat }), ...(note.trim() && { note: note.trim() }) };
    try {
      await addRecovery({ ...content, requestId: idFor(content) });
      toast.success(t("losses.recoverySaved"));
      onClose();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <FormSelect
          control={control}
          name="line"
          label={t("fields.line")}
          placeholder={t("fields.line")}
          options={lines.map(({ code }) => ({ value: code, label: name("lines", code) }))}
        />
        <FormSelect
          control={control}
          name="section"
          label={t("losses.dustFrom")}
          placeholder={t("form.chooseSection")}
          options={sections
            .filter(({ kind, lines }) => kind === "production" && lines.includes(line))
            .map(({ code }) => ({ value: code, label: name("sections", code) }))}
        />
        <FormInput control={control} name="weight" label={t("fields.weight")} placeholder="0.00" inputMode="decimal" dir="auto" />
        <FormSelect
          control={control}
          name="karatGroup"
          label={t("fields.karat")}
          placeholder={t("fields.karat")}
          options={settings.karatRanges.map(({ group }) => ({ value: group, label: group }))}
        />
        <FormInput
          control={control}
          name="karat"
          label={t("fields.exactKarat")}
          placeholder={usualKarat ? t("form.exactKaratHint", { karat: `${usualKarat}` }) : t("form.optional")}
          inputMode="decimal"
          dir="auto"
        />
        <FormInput control={control} name="note" label={t("fields.note")} placeholder={t("form.optional")} />
      </div>
      <DialogFooter>
        <Button type="submit" loading={isPending}>{t("losses.saveRecovery")}</Button>
      </DialogFooter>
    </form>
  );
};

/** Gold got back from the dust of one section. */
const RecoveryDialog: FC<{ onClose: () => void }> = ({ onClose }) => {
  const t = useTranslations("factory.losses");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("addRecovery")}</DialogTitle>
          <DialogDescription>{t("recoveryHint")}</DialogDescription>
        </DialogHeader>
        <WithSetup skeleton={<FormSkeleton cards={[6]} />}>{(setup) => <RecoveryForm {...setup} onClose={onClose} />}</WithSetup>
      </DialogContent>
    </Dialog>
  );
};

export default RecoveryDialog;
