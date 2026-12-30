"use client";
import React, { FC, ReactNode } from "react";
import { Check, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/common/discard-dialog";

export interface FormActionBarProps {
  summary: ReactNode;
  /** Page-level actions rendered before Discard (e.g. Preview). */
  extra?: ReactNode;
  saveLabel: string;
  onSave: () => void;
  saving?: boolean;
  saved?: boolean;
  canSave: boolean;
  discardTitle: string;
  discardDescription: string;
  onDiscard: () => void;
}

// Sticky top bar for multi-item entry forms: keeps Save / Discard away from "Add item".
const FormActionBar: FC<FormActionBarProps> = ({
  summary,
  extra,
  saveLabel,
  onSave,
  saving,
  saved,
  canSave,
  discardTitle,
  discardDescription,
  onDiscard,
}) => (
  <div className="sticky top-0 z-20 -mx-1 flex flex-col gap-3 rounded-lg border bg-background/95 px-4 py-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:flex-row lg:items-center lg:justify-between">
    <div className="text-sm text-muted-foreground">{summary}</div>
    <div className="flex flex-wrap gap-2">
      <ConfirmDialog
        onConfirm={onDiscard}
        text={discardTitle}
        title={discardTitle}
        description={discardDescription}
      >
        <Button
          type="button"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          disabled={saving}
        >
          <Trash2 /> Discard
        </Button>
      </ConfirmDialog>
      {extra}
      <Button type="button" onClick={onSave} loading={saving} disabled={!canSave || saved}>
        {saved ? <Check /> : <Save />} {saved ? "Saved" : saveLabel}
      </Button>
    </div>
  </div>
);

export default FormActionBar;
