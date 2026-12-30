"use client";
import { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import QueryContent from "@/components/common/query-content";
import CardsSkeleton from "@/components/common/skeletons/cards-skeleton";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { balanceTotalsOptions } from "@/queries/balances";

const LAYOUT = "flex flex-col gap-6 lg:flex-row";

export const BalanceTotalsSkeleton = () => (
  <CardsSkeleton cards={2} className={LAYOUT} cardClassName="h-38.5 lg:h-19.5" />
);

interface TotalsCardProps {
  title: string;
  unit: string;
  debit: number;
  credit: number;
  debitClass: string;
  creditClass: string;
}

const TotalsCard: FC<TotalsCardProps> = ({ title, unit, debit, credit, debitClass, creditClass }) => (
  <Card className="w-full gap-0 p-6">
    <div className="flex flex-col justify-between gap-3 lg:flex-row">
      <span>{title}</span>
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 text-sm text-gray-500">Debit + :</span>
        <span className={cn("truncate text-lg font-semibold", debitClass)}>{debit.toFixed(2)}{unit}</span>
      </div>
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 text-sm text-gray-500">Credit - :</span>
        <span className={cn("truncate text-lg font-semibold", creditClass)}>{credit.toFixed(2)}{unit}</span>
      </div>
    </div>
  </Card>
);

/** Gold and cash owed across all customers. */
const BalanceTotals = () => {
  const query = useQuery(balanceTotalsOptions());

  return (
    <div>
      <QueryContent query={query} skeleton={<BalanceTotalsSkeleton />}>
        {(total) => (
          <div className={LAYOUT}>
            <TotalsCard
              title="Gold In Market"
              unit="gr"
              debit={total.totalGoldPositive}
              credit={total.totalGoldNegative}
              debitClass="text-yellow-700"
              creditClass="text-yellow-900"
            />
            <TotalsCard
              title="Cash In Market"
              unit="$"
              debit={total.totalCashPositive}
              credit={total.totalCashNegative}
              debitClass="text-green-700"
              creditClass="text-red-700"
            />
          </div>
        )}
      </QueryContent>
    </div>
  );
};

export default BalanceTotals;
