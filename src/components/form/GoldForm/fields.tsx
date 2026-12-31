"use client";
import React, { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Control, FieldValues, Path, useWatch } from "react-hook-form";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import { useFactoryName } from "@/lib/factory-names";
import { COUNTED_FORMS, IFactorySettings } from "@/types/factory";
import { NONE } from "./validation";

export interface GoldFieldsProps<T extends FieldValues> {
  /** The form must have the fields of `goldFields`. */
  control: Control<T>;
  settings: IFactorySettings;
  /** Gold from outside has its own karat; inside the factory it keeps the giver's. */
  withKarat: boolean;
  /** False where gold has no count, such as melting. */
  canCount: boolean;
  /** Below the weight, such as the giver's balance. */
  weightHint?: ReactNode;
  onBatchBlur?: () => void;
}

/** Karat, weight, count and labels, for the handover and the opening balance. */
const GoldFields = <T extends FieldValues>({ control, settings, withKarat, canCount, weightHint, onBatchBlur }: GoldFieldsProps<T>) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const field = (key: string) => key as Path<T>;
  const [form, karatGroup] = useWatch({ control, name: [field("form"), field("karatGroup")] });
  const usualKarat = settings.karatRanges.find(({ group }) => group === karatGroup)?.defaultKarat;

  return (
    <>
      <FormSelect
        control={control}
        name={field("karatGroup")}
        label={t("fields.karat")}
        placeholder={t("fields.karat")}
        options={settings.karatRanges.map(({ group }) => ({ value: group, label: group }))}
      />
      {withKarat && (
        <FormInput
          control={control}
          name={field("karat")}
          label={t("fields.exactKarat")}
          placeholder={usualKarat ? t("form.exactKaratHint", { karat: `${usualKarat}` }) : t("form.optional")}
          inputMode="decimal"
          dir="auto"
        />
      )}
      <FormSelect
        control={control}
        name={field("form")}
        label={t("fields.form")}
        placeholder={t("fields.form")}
        options={settings.forms
          .filter((code) => canCount || !COUNTED_FORMS.includes(code))
          .map((code) => ({ value: code, label: name("forms", code) }))}
      />
      <div className="space-y-1.5">
        <FormInput control={control} name={field("weight")} label={t("fields.weight")} placeholder="0.00" inputMode="decimal" dir="auto" />
        {weightHint}
      </div>
      {COUNTED_FORMS.includes(form) && (
        <FormInput control={control} name={field("count")} label={t("fields.count")} placeholder="0" inputMode="numeric" dir="auto" />
      )}
      <FormSelect
        control={control}
        name={field("color")}
        label={t("fields.color")}
        placeholder={t("fields.color")}
        options={[
          { value: NONE, label: t("form.noColor") },
          ...settings.colors.map((code) => ({ value: code, label: name("colors", code) })),
        ]}
      />
      <FormInput
        control={control}
        name={field("batchNo")}
        label={t("fields.batchNo")}
        placeholder={t("form.optional")}
        {...(onBatchBlur && { onBlurCapture: onBatchBlur })}
      />
      <FormInput control={control} name={field("note")} label={t("fields.note")} placeholder={t("form.optional")} />
    </>
  );
};

export default GoldFields;
