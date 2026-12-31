"use client";
import React, { FC, ReactNode, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { toNumber } from "@/components/form/GoldForm/validation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useFactoryName } from "@/lib/factory-names";
import { useAddFactorySection, useUpdateFactorySection } from "@/queries/factory";
import { IFactoryLine, IFactorySection } from "@/types/factory";

/** The API's rule for codes: the database is in English. */
export const CODE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
/** "Rose gold" → rose-gold. */
export const toCode = (text: string) => text.trim().toLowerCase().replace(/[\s_]+/g, "-");

const COUNT_MODES = ["balanced", "origin", "none"] as const;

export interface SectionFormDialogProps {
  /** Nothing for a new section. */
  section?: IFactorySection;
  sections: IFactorySection[];
  lines: IFactoryLine[];
  onClose: () => void;
}

const SectionFormDialog: FC<SectionFormDialogProps> = ({ section, sections, lines, onClose }) => {
  const t = useTranslations("factory");
  const name = useFactoryName();
  const getErrorMessage = useErrorMessage();
  const { mutateAsync: add, isPending: adding } = useAddFactorySection();
  const { mutateAsync: update, isPending: updating } = useUpdateFactorySection();
  const [code, setCode] = useState("");
  const [usedBy, setUsedBy] = useState(section?.lines ?? []);
  const [countMode, setCountMode] = useState<IFactorySection["countMode"]>(section?.countMode ?? "balanced");
  const [needsWorker, setNeedsWorker] = useState(section?.needsWorker ?? true);
  const [active, setActive] = useState(section?.active ?? true);
  const [routesTo, setRoutesTo] = useState(section?.routesTo ?? ["vault"]);
  const [allowed, setAllowed] = useState(section?.allowedLossPct?.toString() ?? "");

  const isProduction = !section || section.kind === "production";
  const holdsGold = isProduction || section.kind === "vault" || section.kind === "finished";
  const allowedLossPct = (toNumber(allowed) as number | undefined) ?? null;
  const wrongPct = allowedLossPct !== null && !(allowedLossPct >= 0 && allowedLossPct <= 100);
  const newCode = toCode(code);
  const incomplete = wrongPct || (!section && (!CODE.test(newCode) || !usedBy.length || !routesTo.length));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      if (section) {
        await update({
          code: section.code,
          routesTo,
          ...(holdsGold && { allowedLossPct }),
          ...(isProduction && { countMode, needsWorker, active }),
        });
      } else {
        await add({ code: newCode, lines: usedBy, countMode, needsWorker, routesTo, allowedLossPct });
      }
      toast.success(t("settings.saved"));
      onClose();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{section ? name("sections", section.code) : t("settings.addSection")}</DialogTitle>
          <DialogDescription>{section ? t("settings.sectionHint") : t("settings.newSectionHint")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-5">
          {!section && (
            <>
              <div className="space-y-2">
                <Label htmlFor="section-code">{t("settings.code")}</Label>
                <Input id="section-code" dir="ltr" value={code} maxLength={30} onChange={(e) => setCode(e.target.value)} placeholder="enamel" />
              </div>
              <Toggles
                legend={t("settings.usedBy")}
                options={lines.map(({ code }) => ({ value: code, label: name("lines", code) }))}
                value={usedBy}
                onChange={setUsedBy}
              />
            </>
          )}
          <Toggles
            legend={t("settings.routes")}
            options={sections
              .filter((other) => other.active && other.code !== section?.code && other.kind !== "loss" && other.code !== "receiving")
              .map(({ code }) => ({ value: code, label: name("sections", code) }))}
            value={routesTo}
            onChange={setRoutesTo}
          />
          {holdsGold && (
            <div className="space-y-2">
              <Label htmlFor="allowed-loss">{t("settings.allowedLoss")}</Label>
              <Input
                id="allowed-loss"
                inputMode="decimal"
                dir="auto"
                value={allowed}
                aria-invalid={wrongPct}
                onChange={(e) => setAllowed(e.target.value)}
                placeholder={t("settings.noLimit")}
              />
            </div>
          )}
          {isProduction && (
            <>
              <div className="space-y-2">
                <Label htmlFor="count-mode">{t("settings.countMode")}</Label>
                <Select value={countMode} onValueChange={(value) => setCountMode(value as typeof countMode)}>
                  <SelectTrigger id="count-mode" className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COUNT_MODES.map((mode) => <SelectItem key={mode} value={mode}>{t(`settings.countModes.${mode}`)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Toggle id="needs-worker" label={t("settings.needsWorker")} checked={needsWorker} onChange={setNeedsWorker} />
              {section && <Toggle id="section-active" label={t("settings.active")} checked={active} onChange={setActive} />}
            </>
          )}
          <DialogFooter>
            <Button type="submit" loading={adding || updating} disabled={incomplete}>{t("settings.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const Toggle: FC<{ id: string; label: ReactNode; checked: boolean; onChange: (on: boolean) => void }> = ({ id, label, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4">
    <Label htmlFor={id}>{label}</Label>
    <Switch id={id} dir="ltr" checked={checked} onCheckedChange={onChange} />
  </div>
);

const Toggles: FC<{
  legend: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (value: string[]) => void;
}> = ({ legend, options, value, onChange }) => (
  <fieldset className="space-y-2">
    <legend className="text-sm font-medium">{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const on = value.includes(option.value);
        return (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={on ? "default" : "outline"}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((item) => item !== option.value) : [...value, option.value])}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  </fieldset>
);

export default SectionFormDialog;
