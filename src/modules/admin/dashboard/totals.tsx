"use client";
import QueryContent from "@/components/common/query-content";
import CardsSkeleton from "@/components/common/skeletons/cards-skeleton";
import SummaryCard from "@/components/common/summary-card";
import { balanceTotalsOptions } from "@/queries/balances";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Weight } from "lucide-react";

const LAYOUT = "grid grid-cols-2 md:grid-cols-4 gap-4 relative";

export const DashboardTotalsSkeleton = () => (
  <CardsSkeleton cards={4} className={LAYOUT} cardClassName="h-46 lg:h-41.5" />
);

const DashboardTotals = () => {
  const query = useQuery(balanceTotalsOptions());

  return (
    <div>
      <QueryContent query={query} skeleton={<DashboardTotalsSkeleton />}>
        {(total) => (
          <div className={LAYOUT}>
            <SummaryCard
              title="Debit Gold in Market"
              icon={<Weight size={22} />}
              positive={true}
              symbol="gr"
              value={`${total.totalGoldPositive.toFixed(2)}`}
            />

            <SummaryCard
              title="Debit Cash in Market"
              icon={<Weight size={22} />}
              positive={false}
              value={`${total.totalGoldNegative.toFixed(2)}`}
            />

            <SummaryCard
              title="Debit Cash in Market"
              icon={<Banknote size={25} />}
              positive={true}
              value={`$ ${total.totalCashPositive.toFixed(2)}`}
            />

            <SummaryCard
              title="Credit Cash in Market"
              icon={<Banknote size={25} />}
              positive={false}
              value={`$ ${total.totalCashNegative.toFixed(2)}`}
            />
          </div>
        )}
      </QueryContent>
    </div>
  );
};

export default DashboardTotals;
