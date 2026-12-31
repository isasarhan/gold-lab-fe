"use client";
import React, { FC, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createGoldMovementColumns } from "@/components/columns/gold-movement-columns";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import Table from "@/components/common/table";
import TableToolbar from "@/components/common/table-toolbar";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { goldMovementsOptions } from "@/queries/factory";
import { goldMovementFilters } from "@/queries/filters";
import { IGoldMovement } from "@/types/factory";
import MovementDialogs from "../components/movement-dialogs";
import MovementsFilter, { useAppliedMovementFilters } from "./movements-filter";

const MovementsModule: FC<{ canModify?: boolean }> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const applied = useAppliedMovementFilters();
  const query = useQuery(goldMovementsOptions(goldMovementFilters(searchParams)));
  const [viewing, setViewing] = useState<IGoldMovement | null>(null);
  const columns = useMemo(() => createGoldMovementColumns(setViewing), []);

  return (
    <div className="flex flex-col gap-3 pb-7">
      <TableToolbar search="gold" applied={applied} filterForm={(close) => <MovementsFilter onDone={close} />} />
      <QueryContent query={query} skeleton={<TableSkeleton columns={columns.length} pagination />}>
        {({ data, page, pages, total }) => (
          <Table
            data={data}
            columns={columns}
            page={page}
            pages={pages}
            total={total}
            isUpdating={query.isPlaceholderData}
            onRowClick={setViewing}
          />
        )}
      </QueryContent>
      <MovementDialogs movement={viewing} canModify={canModify} onClose={() => setViewing(null)} />
    </div>
  );
};

export default MovementsModule;
