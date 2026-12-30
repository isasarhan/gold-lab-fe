"use client";
import React, { FC, ReactNode, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { useTranslations } from "next-intl";
import { Printer, RotateCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PrintSlip, { SlipData } from "./print-slip";
import { DEFAULT_PRINT_SIZE, pageStyle, PRINT_SIZES, PrintSize } from "./print-config";

export interface PrintSlipDialogProps {
  slip: SlipData | null;
  title: string;
  description?: ReactNode;
  /** Renders a trigger button; omit when the dialog is opened via `open`. */
  triggerLabel?: ReactNode;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Printing waits while the balance loads; a failure is shown with a retry. */
  balanceStatus?: "loading" | "error" | "ready";
  onRetryBalance?: () => void;
}

const PrintSlipDialog: FC<PrintSlipDialogProps> = ({
  slip,
  title,
  description,
  triggerLabel,
  disabled,
  open,
  onOpenChange,
  balanceStatus = "ready",
  onRetryBalance,
}) => {
  const t = useTranslations("print.dialog");
  const [size, setSize] = useState<PrintSize>(DEFAULT_PRINT_SIZE);
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: slip ? `${title.replace(/\s+/g, "-")}-${slip.number}` : title,
    pageStyle: pageStyle(size),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {triggerLabel && (
        <DialogTrigger asChild>
          <Button type="button" variant="outline" disabled={disabled}>
            <Printer /> {triggerLabel}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">{t("paperSize")}</span>
          <Select value={size} onValueChange={(v) => setSize(v as PrintSize)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(PRINT_SIZES) as PrintSize[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {t(`sizes.${PRINT_SIZES[key].labelKey}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {balanceStatus === "loading" && (
          <p role="status" className="text-sm text-muted-foreground">{t("balanceLoading")}</p>
        )}
        {balanceStatus === "error" && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/30 px-4 py-2.5 text-sm"
          >
            <TriangleAlert className="size-4 shrink-0 text-destructive" />
            <span className="flex-1">{t("balanceFailed")}</span>
            <Button type="button" variant="outline" size="sm" onClick={onRetryBalance}>
              <RotateCw /> {t("retryBalance")}
            </Button>
          </div>
        )}

        <div className="overflow-x-auto rounded-md border bg-muted p-4">
          <div className="mx-auto w-fit bg-white p-[8mm] shadow-sm">
            {slip && <PrintSlip ref={contentRef} slip={slip} size={size} />}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => handlePrint()} disabled={!slip || balanceStatus === "loading"}>
            <Printer /> {t("print")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PrintSlipDialog;
