"use client";
import ConfirmDialog from "@/components/common/discard-dialog";
import FormDate from "@/components/common/form/date";
import FormInput from "@/components/common/form/input";
import FormSelect from "@/components/common/form/select";
import FormTextArea from "@/components/common/form/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IDailyWorkflow, IReport, Sector } from "@/types/daily-workflow";
import { Karat } from "@/types/invoice";
import React, { FC, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import ReportTable from "../components/report-table";
import { zodResolver } from "@hookform/resolvers/zod";
import { AddDailyReportSchema } from "../validation";
import * as z from "zod";
import { useQuery } from "@tanstack/react-query";
import QueryContent from "@/components/common/query-content";
import FormSkeleton from "@/components/common/skeletons/form-skeleton";
import { dailyReportEditOptions, useUpdateDailyReport } from "@/queries/daily-reports";

export interface ViewDailyWorkflowModuleProps {
  id: string;
}

const ViewDailyWorkflowModule: FC<ViewDailyWorkflowModuleProps> = ({ id }) => {
  const query = useQuery(dailyReportEditOptions(id));

  return (
    <QueryContent query={query} skeleton={<FormSkeleton heading={false} cards={[3, 5]} />}>
      {(report) => <EditDailyReportForm report={report} />}
    </QueryContent>
  );
};

const EditDailyReportForm: FC<{ report: IDailyWorkflow }> = ({ report }) => {
  const { mutateAsync: updateDailyWorkflow, isPending } = useUpdateDailyReport();
  const getErrorMessage = useErrorMessage();
  const [reports, setReports] = useState<IReport[]>(report.reports);

  const form = useForm({
    mode: "onBlur",
    resolver: zodResolver(AddDailyReportSchema),
    defaultValues: {
      karat: Karat.K18,
      date: new Date(report.date),
    },
  });
  const { handleSubmit, watch } = form;

  type DailtReportData = z.infer<typeof AddDailyReportSchema>;

  const onSubmit = async (data: DailtReportData) => {
    const { date, ...report } = data;
    setReports((prev) => [...prev, report]);
  };

  const handleSave = async () => {
    try {
      await updateDailyWorkflow({ id: report._id!, report: { reports, date: watch("date") } });
      toast.success("Report updated successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };
  const handleDiscardInvoice = () => {
    setReports([]);
    form.reset({
      karat: Karat.K18,
      date: watch("date"),
    });
  };
  const handleEditReport = (report: IReport, index: number) => {
    setReports((prevReport) => prevReport.filter((_, i) => i !== index));
    form.reset({ date: watch("date"), ...report });
  };
  const handleDeleteReport = (index: number) => {
    setReports((prevReport) => prevReport.filter((_, i) => i !== index));
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
      <Card className="p-5">
        <div className="flex gap-3 flex-col lg:flex-row">
          <div className="flex lg:w-1/3">
            <FormSelect
              control={form.control}
              name="from"
              label="From"
              placeholder="Select Type"
              options={Object.values(Sector).map((type) => ({
                label: type,
                value: type,
              }))}
            />
          </div>
          <div className="flex lg:w-1/3">
            <FormSelect
              control={form.control}
              name="to"
              label="To"
              placeholder="Select Type"
              options={Object.values(Sector).map((type) => ({
                label: type,
                value: type,
              }))}
            />
          </div>
          <div className="flex lg:w-1/3">
            <FormDate
              control={form.control}
              name="date"
              label="Date"
              placeholder="Pick a date"
            />
          </div>
        </div>
      </Card>
      <Card className="p-5">
        <div className="flex gap-3 flex-col lg:flex-row">
          <div className="flex lg:w-1/3">
            <FormInput
              control={form.control}
              name="weight"
              label="Weight"
              placeholder="Enter weight"
            />
          </div>
          <div className="flex lg:w-1/3">
            <FormInput
              control={form.control}
              name="quantity"
              label="Quantity"
              placeholder="Enter quantity"
            />
          </div>
          <div className="flex lg:w-1/3">
            <FormSelect
              control={form.control}
              name="karat"
              label="Karat"
              defaultValue={watch("karat")}
              placeholder="Select Type"
              options={Object.values(Karat).map((karat) => ({
                label: karat,
                value: karat,
              }))}
            />
          </div>
        </div>
        <FormTextArea
          control={form.control}
          name="description"
          label="Description"
          placeholder="Enter description"
        />
        <div className="flex justify-between flex-col lg:flex-row">
          <div className="mb-3 lg:mb-0">
            <Button variant={"secondary"} type="submit">
              Add
            </Button>
          </div>
          <div className="flex gap-3">
            <ConfirmDialog
              onConfirm={handleDiscardInvoice}
              text="Discard Report"
              title="Discard Report"
              description="Are you sure you want to discard Report?"
            >
              <Button type="button" variant={"destructive"}>
                Discard Report
              </Button>
            </ConfirmDialog>
            <Button type="button" onClick={handleSave} loading={isPending} disabled={reports.length === 0}>
              Update Report
            </Button>
          </div>
        </div>
      </Card>
      <ReportTable
        reports={reports}
        onDelete={handleDeleteReport}
        onEdit={handleEditReport}
      />
    </form>
  );
};

export default ViewDailyWorkflowModule;
