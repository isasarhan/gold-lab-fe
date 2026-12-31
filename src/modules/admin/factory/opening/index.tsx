"use client";
import React, { FC, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import FormSelect from "@/components/common/form/select";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import GoldFields from "@/components/form/GoldForm/fields";
import { EMPTY, GOLD_DEFAULTS, goldFields, requireCount, toSaveGold } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { useRequestId } from "@/lib/request-id";
import {
  factoryLinesOptions, factorySectionsOptions, factorySettingsOptions, goldBalancesOptions, useAddOpeningBalance,
} from "@/queries/factory";
import { COUNTED_FORMS, IFactoryLine, IFactorySection, IFactorySettings, ISaveOpening } from "@/types/factory";
import { Grams, Ltr, Pieces } from "../components/gold-text";
import { toHolder, useReceivers } from "../components/worker-options";

const createOpeningSchema = () =>
  z.object({ ...goldFields, to: z.string().min(1), toWorker: z.string() }).superRefine(requireCount);

type OpeningValues = z.output<ReturnType<typeof createOpeningSchema>>;

interface OpeningItem {
  save: ISaveOpening["items"][number];
  worker?: string;
}

const OpeningModule: FC = () => {
  const t = useTranslations("factory.opening");
  const lines = useQuery(factoryLinesOptions());
  const sections = useQuery(factorySectionsOptions());
  const settings = useQuery(factorySettingsOptions());
  const skeleton = <FormSkeleton cards={[8]} />;

  return (
    <QueryContent query={settings} skeleton={skeleton}>
      {(settings) =>
        settings.goLiveDate ? (
          <Card className="p-5 text-sm">{t("live", { date: format(new Date(settings.goLiveDate), "dd/MM/yyyy") })}</Card>
        ) : (
          <QueryContent query={lines} skeleton={skeleton}>
            {(lines) => (
              <QueryContent query={sections} skeleton={skeleton}>
                {(sections) => <Opening lines={lines} sections={sections} settings={settings} />}
              </QueryContent>
            )}
          </QueryContent>
        )
      }
    </QueryContent>
  );
};

const Opening: FC<{ lines: IFactoryLine[]; sections: IFactorySection[]; settings: IFactorySettings }> = ({ lines, sections, settings }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const getErrorMessage = useErrorMessage();
  const { idFor, done } = useRequestId();
  const { mutateAsync: addOpening, isPending } = useAddOpeningBalance();
  const { data: balances = [] } = useQuery(goldBalancesOptions());
  const [items, setItems] = useState<OpeningItem[]>([]);

  const form = useForm({
    resolver: zodResolver(createOpeningSchema()),
    defaultValues: { ...GOLD_DEFAULTS, to: "vault", toWorker: "" },
  });
  const { control, setValue, handleSubmit, setFocus } = form;
  const [line, toCode, toWorker, goldForm] = form.watch(["line", "to", "toWorker", "form"]);
  const choices = sections.filter(({ lines, kind }) => lines.includes(line) && kind !== "external" && kind !== "loss");
  const to = choices.find(({ code }) => code === toCode);
  const receivers = useReceivers(to);
  const canCount = to?.countMode !== "none";
  const workerFits = receivers.isPending || !toWorker || receivers.options.some(({ value }) => value === toWorker);

  useEffect(() => {
    if (!to && toCode) setValue("to", "");
    if (!workerFits) setValue("toWorker", "");
    if (!canCount && COUNTED_FORMS.includes(goldForm)) setValue("form", "metal");
  }, [to, toCode, workerFits, canCount, goldForm, setValue]);

  const add = (values: OpeningValues) => {
    if (to?.kind === "production" && !values.toWorker) {
      return form.setError("toWorker", { message: t("form.chooseWorker") });
    }
    const holder = toHolder(values.to, values.toWorker);
    setItems((current) => [
      ...current,
      {
        save: { ...toSaveGold(values, { withKarat: true }), to: holder },
        worker: holder.employee && receivers.options.find(({ value }) => value === holder.employee)?.label,
      },
    ]);
    for (const field of ["weight", "count", "karat"] as const) setValue(field, EMPTY);
    for (const field of ["note", "batchNo"] as const) setValue(field, "");
    setFocus("weight");
  };

  const save = async () => {
    const opening = { items: items.map(({ save }) => save) };
    try {
      const { count } = await addOpening({ ...opening, requestId: idFor(opening) });
      done();
      setItems([]);
      toast.success(t("opening.saved", { count }));
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <div className="space-y-4 pb-7">
      <p className="text-sm text-muted-foreground">{t("opening.description")}</p>
      {balances.length > 0 && (
        <p role="status" className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm">{t("opening.existing")}</p>
      )}
      <Card className="p-5">
        <form onSubmit={handleSubmit(add)} className="space-y-5">
          <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <FormSelect
              control={control}
              name="line"
              label={t("fields.line")}
              placeholder={t("fields.line")}
              options={lines.map(({ code }) => ({ value: code, label: name("lines", code) }))}
            />
            <FormSelect
              control={control}
              name="to"
              label={t("fields.to")}
              placeholder={t("form.chooseSection")}
              options={choices.map(({ code }) => ({ value: code, label: name("sections", code) }))}
            />
            {receivers.options.length > 0 && (
              <FormSelect
                control={control}
                name="toWorker"
                label={t("fields.worker")}
                placeholder={t("form.chooseWorker")}
                options={receivers.options}
              />
            )}
            <GoldFields control={control} settings={settings} withKarat canCount={canCount} />
          </div>
          {to?.needsWorker && !receivers.isPending && receivers.options.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("form.noWorkers", { section: name("sections", to.code) })}</p>
          )}
          <Button type="submit" variant="outline" className="w-full sm:w-auto">{t("opening.add")}</Button>
        </form>
      </Card>
      <Card className="gap-3 p-5">
        <h2 className="font-semibold">{t("opening.list")}</h2>
        {items.length ? (
          <ul className="divide-y">
            {items.map(({ save, worker }, index) => (
              <li key={index} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span>
                  <span className="font-medium">{[name("sections", save.to.section), worker].filter(Boolean).join(" · ")}</span>
                  <span className="block text-xs text-muted-foreground">
                    <Ltr>{[save.karatGroup, save.karat && `(${save.karat})`].filter(Boolean).join(" ")}</Ltr>
                    {" · "}
                    {[name("lines", save.line), name("forms", save.form), save.color && name("colors", save.color)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-end font-medium">
                    <Grams value={save.weight} />
                    {save.count && <span className="block text-xs font-normal text-muted-foreground"><Pieces count={save.count} /></span>}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t("opening.remove")}
                    disabled={isPending}
                    onClick={() => setItems((current) => current.filter((_, other) => other !== index))}
                  >
                    <X />
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t("opening.listEmpty")}</p>
        )}
        <Button type="button" loading={isPending} disabled={!items.length} onClick={save} className="w-full sm:w-auto sm:self-start">
          {t("opening.save")}
        </Button>
      </Card>
    </div>
  );
};

export default OpeningModule;
