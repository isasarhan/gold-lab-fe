"use client";
import React, { FC, ReactNode, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { toNumber } from "@/components/form/GoldForm/validation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { allFactorySectionsOptions, factoryLinesOptions, factorySettingsOptions, useUpdateFactorySettings } from "@/queries/factory";
import { IFactoryLine, IFactorySection, IFactorySettings } from "@/types/factory";
import { Ltr } from "../components/gold-text";
import SectionFormDialog, { CODE, toCode } from "./section-form-dialog";

/** Have rules of their own in the API, so they can't be removed. */
const BUILT_IN_FORMS = ["metal", "rings", "pieces", "solder", "filings", "scrap", "stones", "other"];

const FactorySettingsModule: FC = () => {
  const lines = useQuery(factoryLinesOptions());
  const sections = useQuery(allFactorySectionsOptions());
  const settings = useQuery(factorySettingsOptions());
  const skeleton = <FormSkeleton cards={[6, 9]} />;

  return (
    <div className="space-y-4 pb-7">
      <QueryContent query={sections} skeleton={skeleton}>
        {(sections) => (
          <QueryContent query={lines} skeleton={skeleton}>
            {(lines) => <Sections sections={sections} lines={lines} />}
          </QueryContent>
        )}
      </QueryContent>
      <QueryContent query={settings} skeleton={skeleton}>
        {(settings) => (
          <>
            <KaratRanges key={JSON.stringify(settings.karatRanges)} ranges={settings.karatRanges} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Codes group="colors" codes={settings.colors} />
              <Codes group="forms" codes={settings.forms} fixed={BUILT_IN_FORMS} />
            </div>
          </>
        )}
      </QueryContent>
    </div>
  );
};

const Part: FC<{ title: string; hint: string; action?: ReactNode; children: ReactNode }> = ({ title, hint, action, children }) => (
  <Card className="gap-4 p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      {action}
    </div>
    {children}
  </Card>
);

const Sections: FC<{ sections: IFactorySection[]; lines: IFactoryLine[] }> = ({ sections, lines }) => {
  const t = useTranslations("factory.settings");
  const name = useFactoryName();
  /** A section to edit, or true for a new one. */
  const [editing, setEditing] = useState<IFactorySection | true | null>(null);

  return (
    <Part
      title={t("sections")}
      hint={t("sectionsHint")}
      action={<Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}><Plus /> {t("addSection")}</Button>}
    >
      <ul className="divide-y">
        {sections
          .filter(({ kind }) => kind !== "loss")
          .map((section) => (
            <li key={section.code}>
              <button
                type="button"
                onClick={() => setEditing(section)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-md py-3 text-start text-sm hover:bg-muted/50"
              >
                <span>
                  <span className="font-medium">{name("sections", section.code)}</span>
                  {!section.active && <Badge variant="outline" className="ms-2">{t("off")}</Badge>}
                  <span className="block text-xs text-muted-foreground">
                    {section.routesTo.length ? t("goesTo", { sections: section.routesTo.map((code) => name("sections", code)).join(" · ") }) : t("goesNowhere")}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                  {typeof section.allowedLossPct === "number" && <Ltr>{`≤ ${section.allowedLossPct}%`}</Ltr>}
                  <ChevronRight className="size-4 rtl:rotate-180" />
                </span>
              </button>
            </li>
          ))}
      </ul>
      {editing && (
        <SectionFormDialog
          section={editing === true ? undefined : editing}
          sections={sections}
          lines={lines}
          onClose={() => setEditing(null)}
        />
      )}
    </Part>
  );
};

const RANGE_FIELDS = ["min", "max", "defaultKarat"] as const;

const KaratRanges: FC<{ ranges: IFactorySettings["karatRanges"] }> = ({ ranges }) => {
  const t = useTranslations("factory.settings");
  const getErrorMessage = useErrorMessage();
  const { mutateAsync: update, isPending } = useUpdateFactorySettings();
  const [typed, setTyped] = useState(() => ranges.map(({ min, max, defaultKarat }) => ({ min: `${min}`, max: `${max}`, defaultKarat: `${defaultKarat}` })));
  const values = ranges.map(({ group }, index) => ({
    group,
    min: toNumber(typed[index].min) as number,
    max: toNumber(typed[index].max) as number,
    defaultKarat: toNumber(typed[index].defaultKarat) as number,
  }));
  const complete = values.every((value) => RANGE_FIELDS.every((field) => value[field] > 0));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await update({ karatRanges: values });
      toast.success(t("saved"));
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Part title={t("karats")} hint={t("karatsHint")}>
      <form onSubmit={save} className="space-y-4">
        {ranges.map(({ group }, index) => (
          <fieldset key={group} className="grid grid-cols-3 gap-3 rounded-lg border p-4">
            <legend className="px-1 text-sm font-semibold"><Ltr>{group}</Ltr></legend>
            {RANGE_FIELDS.map((field) => (
              <div key={field} className="space-y-2">
                <Label htmlFor={`${group}-${field}`}>{t(field)}</Label>
                <Input
                  id={`${group}-${field}`}
                  inputMode="decimal"
                  dir="auto"
                  value={typed[index][field]}
                  onChange={(e) =>
                    setTyped((current) => current.map((row, other) => (other === index ? { ...row, [field]: e.target.value } : row)))
                  }
                />
              </div>
            ))}
          </fieldset>
        ))}
        <Button type="submit" loading={isPending} disabled={!complete}>{t("save")}</Button>
      </form>
    </Part>
  );
};

/** Colors or descriptions, saved one change at a time. */
const Codes: FC<{ group: "colors" | "forms"; codes: string[]; fixed?: string[] }> = ({ group, codes, fixed = [] }) => {
  const t = useTranslations("factory.settings");
  const name = useFactoryName();
  const getErrorMessage = useErrorMessage();
  const { mutateAsync: update, isPending } = useUpdateFactorySettings();
  const [text, setText] = useState("");
  const code = toCode(text);

  const save = async (next: string[]) => {
    try {
      await update({ [group]: next });
      setText("");
      toast.success(t("saved"));
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Part title={t(group)} hint={t("codesHint")}>
      <ul className="flex flex-wrap gap-2">
        {codes.map((item) => (
          <li key={item} className="flex items-center gap-1 rounded-md border px-2.5 py-1 text-sm">
            {name(group, item)}
            {!fixed.includes(item) && codes.length > 1 && (
              <button
                type="button"
                disabled={isPending}
                aria-label={t("remove", { name: name(group, item) })}
                onClick={() => save(codes.filter((other) => other !== item))}
                className="cursor-pointer text-muted-foreground hover:text-destructive"
              >
                <X className="size-3.5" />
              </button>
            )}
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void save([...codes, code]);
        }}
      >
        <Input dir="ltr" aria-label={t("code")} value={text} maxLength={30} onChange={(e) => setText(e.target.value)} placeholder="rose-gold" />
        <Button type="submit" variant="outline" loading={isPending} disabled={!CODE.test(code) || codes.includes(code)}>{t("add")}</Button>
      </form>
    </Part>
  );
};

export default FactorySettingsModule;
