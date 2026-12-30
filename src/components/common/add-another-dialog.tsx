"use client";
import React, { FC, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface AddAnotherDialogProps {
  open: boolean;
  /** Called with false for "No" (and for Esc / outside click). */
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  extra?: ReactNode;
}

const AddAnotherDialog: FC<AddAnotherDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel,
  extra,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogFooter className="gap-2 sm:justify-between">
        <div>{extra}</div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            No
          </Button>
          <Button
            type="button"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default AddAnotherDialog;
