"use client";
import React, { FC, useState } from "react";
import { startOfToday } from "date-fns";
import DailyReportFilter from "./components/report-filter";
import { Card, CardContent } from "@/components/ui/card";
import { dateFormatter } from "@/lib/dateFormatter";
import Link from "next/link";
import { Pen } from "lucide-react";
import { Button } from "@/components/ui/button";
import QueryContent from "@/components/common/query-content";
import TableSkeleton from "@/components/common/skeletons/table-skeleton";
import TableComp from "@/components/common/table";
import { dailyWorkflowColumns } from "@/components/columns/daily-workflow-columns";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { dailyReportOptions } from "@/queries/daily-reports";
import { useQuery } from "@tanstack/react-query";

export interface DailyWorkFLowModuleProps {
  canModify?: boolean;
}

const DailyWorkFLowModule: FC<DailyWorkFLowModuleProps> = ({ canModify = false }) => {
  const { searchParams } = useUrlFilters();
  const [today] = useState(() => startOfToday().toISOString());
  const date = searchParams.get("date") ?? today;
  const query = useQuery(dailyReportOptions(date));

  return (
    <div className="flex flex-col gap-5">
      {/* The key makes the form follow the URL, e.g. when going back. */}
      <DailyReportFilter key={date} date={date} />
      <QueryContent query={query} skeleton={<TableSkeleton columns={dailyWorkflowColumns.length} rows={4} />}>
        {(report) => (
          <Card className="w-full shadow-md">
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold mb-4">
                  Report Balances – {dateFormatter(report?.date?.toString() ?? date)}
                </h2>
                {canModify && report && (
                  <Link href={`/admin/daily-workflow/${report._id}`}>
                    <Button variant={"default"} size={"icon"} aria-label="Edit report">
                      <Pen />
                    </Button>
                  </Link>
                )}
              </div>
              <TableComp
                data={report?.balances ?? []}
                columns={dailyWorkflowColumns}
                isUpdating={query.isPlaceholderData}
              />
            </CardContent>
          </Card>
        )}
      </QueryContent>
    </div>
  );
};

export default DailyWorkFLowModule;
