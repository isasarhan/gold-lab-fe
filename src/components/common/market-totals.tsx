"use client";
import QueryContent from "@/components/common/query-content";
import CardsSkeleton from "@/components/common/skeletons/cards-skeleton";
import SummaryCard from "@/components/common/summary-card";
import { formatGrams, formatUsd } from "@/lib/currency";
import { balanceTotalsOptions } from "@/queries/balances";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Weight } from "lucide-react";

const LAYOUT = "grid grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4";

export const MarketTotalsSkeleton = () => (
  <CardsSkeleton cards={4} className={LAYOUT} cardClassName="h-37.5 sm:h-32.5 lg:h-34.5" />
);

/** Gold and cash owed across all customers, on the dashboard and the balances page. */
const MarketTotals = () => {
  const query = useQuery(balanceTotalsOptions());

  return (
    <div>
      <QueryContent query={query} skeleton={<MarketTotalsSkeleton />}>
        {(total) => (
          <div className={LAYOUT}>
            <SummaryCard
              title="Debit Gold in Market"
              icon={<Weight />}
              tone="gold"
              description="Customers owe us"
              value={formatGrams(total.totalGoldPositive)}
            />

            <SummaryCard
              title="Credit Gold in Market"
              icon={<Weight />}
              tone="gold"
              description="We owe customers"
              value={formatGrams(total.totalGoldNegative)}
            />

            <SummaryCard
              title="Debit Cash in Market"
              icon={<Banknote />}
              tone="cash"
              description="Customers owe us"
              value={formatUsd(total.totalCashPositive)}
            />

            <SummaryCard
              title="Credit Cash in Market"
              icon={<Banknote />}
              tone="cash"
              description="We owe customers"
              value={formatUsd(total.totalCashNegative)}
            />
          </div>
        )}
      </QueryContent>
    </div>
  );
};

export default MarketTotals;
