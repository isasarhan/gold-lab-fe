"use client";
import React, { FC } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import ConfirmDeleteDialog from "@/components/common/confirm-delete-dialog";
import { useRequestId } from "@/lib/request-id";

export interface ReverseRecordDialogProps {
  id: string;
  title: string;
  description: string;
  success: string;
  reverse: (reversal: { id: string; requestId: string }) => Promise<unknown>;
  onClose: () => void;
}

/** The question before reversing a whole melt or closing count. */
const ReverseRecordDialog: FC<ReverseRecordDialogProps> = ({ id, title, description, success, reverse, onClose }) => {
  const t = useTranslations("factory.movements");
  const { idFor } = useRequestId();

  return (
    <ConfirmDeleteDialog
      title={title}
      description={description}
      confirmText={t("reverse")}
      onConfirm={async () => {
        await reverse({ id, requestId: idFor(id) });
        toast.success(success);
      }}
      onClose={onClose}
    />
  );
};

export default ReverseRecordDialog;
