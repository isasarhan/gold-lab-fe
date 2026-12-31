"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createBalanceColumns } from "@/components/columns/balances-columns";
import MarketTotals from "@/components/common/market-totals";
import QueryContent from "@/components/common/query-content";
import RecordDetailsDialog from "@/components/common/record-details-dialog";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { balanceListOptions } from "@/queries/balances";
import { balanceFilters } from "@/queries/filters";
import { IBalance } from "@/types/balance";
import BalancesFilter, { appliedBalanceFilters } from "./components/balances-filter";

export interface BalancesModuleProps {
  canModify?: boolean;
}

const editUrl = (balance: IBalance) => `/admin/balances/${balance._id}/edit`;

const BalancesModule: FC<BalancesModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const query = useQuery(balanceListOptions(balanceFilters(searchParams)));
  // Kept here and not in the rows: a refresh can move another record into the row of an open dialog.
  const [viewing, setViewing] = useState<IBalance | null>(null);
  const columns = useMemo(
    () => createBalanceColumns({ view: setViewing, edit: canModify ? { href: editUrl } : undefined }),
    [canModify],
  );

  return (
    <div className="flex flex-col gap-3 pb-7">
      <MarketTotals />
      <TableToolbar
        search="customer"
        applied={appliedBalanceFilters(searchParams)}
        filterForm={(close) => <BalancesFilter onDone={close} />}
      />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} pagination />}>
        {(list) => (
          <Table
            data={list.data}
            columns={columns}
            page={list.page}
            pages={list.pages}
            total={list.total}
            isUpdating={query.isPlaceholderData}
            onRowClick={setViewing}
          />
        )}
      </QueryContent>
      {viewing && (
        <RecordDetailsDialog
          title={`Balance of ${viewing.customer.name}`}
          fields={[
            { label: "Phone", value: viewing.customer.phone },
            { label: "Gold", value: viewing.gold.toFixed(2) },
            { label: "Cash", value: viewing.cash.toFixed(2) },
          ]}
          edit={canModify ? editUrl(viewing) : undefined}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
};

export default BalancesModule;
