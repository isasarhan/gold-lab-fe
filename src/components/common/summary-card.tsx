import { FC, ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const TONES = {
  gold: "bg-primary/10 text-primary",
  cash: "bg-emerald-600/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-400",
};

export interface SummaryCardProps {
  title: string;
  value: string;
  /** One short line saying what the number means. */
  description: string;
  icon: ReactNode;
  tone: keyof typeof TONES;
}

const SummaryCard: FC<SummaryCardProps> = ({ title, value, description, icon, tone }) => (
  <Card className="min-w-0 gap-3 p-4 lg:p-5">
    <div className="flex items-start justify-between gap-2">
      <span className="text-muted-foreground text-sm font-medium">{title}</span>
      <span className={cn("shrink-0 rounded-lg p-2 [&_svg]:size-4", TONES[tone])}>{icon}</span>
    </div>
    <div className="mt-auto">
      <p className="text-base font-semibold tracking-tight tabular-nums sm:text-2xl">
        {/* Keeps "-5.00 gr" in this order on Arabic pages. */}
        <bdi dir="ltr">{value}</bdi>
      </p>
      <p className="text-muted-foreground mt-1 text-xs">{description}</p>
    </div>
  </Card>
);

export default SummaryCard;
