"use client";
import React, { FC, ReactNode } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface RecordDetailsDialogProps {
  title: string;
  fields: { label: string; value: ReactNode }[];
  /** The edit page, or what opens the edit dialog. */
  edit?: string | (() => void);
  onDelete?: () => void;
  /** Other buttons, for records with their own kinds of change. */
  actions?: { label: string; onClick: () => void }[];
  onClose: () => void;
}

const isEmpty = (value: ReactNode) => value === undefined || value === null || value === "";

/** Read-only details, for records that don't have a page of their own. */
const RecordDetailsDialog: FC<RecordDetailsDialogProps> = ({ title, fields, edit, onDelete, actions = [], onClose }) => {
  const t = useTranslations("common.table");

  /** Closes this popup first, so there's only one on screen. */
  const closeThen = (action: () => void) => () => {
    onClose();
    action();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[85vh] overflow-y-auto outline-none"
        // Otherwise the first button, Delete, starts focused.
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
      >
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">{title}</DialogTitle>
          <DialogDescription className="sr-only">{t("detailsHint")}</DialogDescription>
        </DialogHeader>
        <dl className="divide-y text-sm">
          {fields.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-6 py-2.5">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="whitespace-pre-wrap text-end font-medium wrap-anywhere">{isEmpty(value) ? "-" : value}</dd>
            </div>
          ))}
        </dl>
        {(edit || onDelete || actions.length > 0) && (
          <DialogFooter>
            {onDelete && (
              <Button type="button" variant="destructive" onClick={closeThen(onDelete)}>
                {t("delete")}
              </Button>
            )}
            {actions.map(({ label, onClick }) => (
              <Button key={label} type="button" variant="outline" onClick={closeThen(onClick)}>
                {label}
              </Button>
            ))}
            {typeof edit === "string" ? (
              <Button asChild>
                <Link href={edit}>{t("edit")}</Link>
              </Button>
            ) : (
              edit && (
                <Button type="button" onClick={closeThen(edit)}>
                  {t("edit")}
                </Button>
              )
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RecordDetailsDialog;
