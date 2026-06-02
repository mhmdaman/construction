"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { ReportType } from "@prisma/client";
import {
  FormProvider,
  useForm,
  useWatch,
  type Resolver,
  type SubmitHandler,
} from "react-hook-form";
import { toast } from "sonner";

import { createReport, submitReport, updateReport } from "@/actions/report.actions";
import { LabourTable } from "@/components/forms/LabourTable";
import { MaterialTable } from "@/components/forms/MaterialTable";
import { PaymentTable } from "@/components/forms/PaymentTable";
import {
  reportDefaultValues,
  type ReportFormReport,
  type ReportFormValues,
  type SiteOption,
} from "@/components/forms/report-form-types";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { reportSchema } from "@/lib/validations";

const labelClass = "mb-1 block text-xs uppercase tracking-widest text-[#666]";
const inputClass =
  "w-full border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white outline-none focus:border-[#444]";
const sectionLabelClass =
  "mb-3 border-b border-[#222] pb-1 text-xs uppercase tracking-widest text-[#444]";

type ReportFormProps = {
  sites: SiteOption[];
  supervisorName: string;
  report?: ReportFormReport | undefined;
};

export function ReportForm({ sites, supervisorName, report }: ReportFormProps) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = useState<"draft" | "submit" | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const defaultValues = useMemo(() => reportDefaultValues(sites, report), [sites, report]);
  const methods = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema) as Resolver<ReportFormValues>,
    defaultValues,
    mode: "onSubmit",
  });

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = methods;

  const reportType = useWatch({ control, name: "reportType" });
  const selectedSiteId = useWatch({ control, name: "siteId" });
  const selectedSite = sites.find((site) => site.id === selectedSiteId);

  useEffect(() => {
    if (selectedSite?.location) {
      setValue("location", selectedSite.location, { shouldDirty: true });
    }
  }, [selectedSite?.location, setValue]);

  const submitValues = async (values: ReportFormValues, shouldSubmit: boolean) => {
    const saved = report
      ? await updateReport(report.id, values)
      : await createReport(values);

    if (!saved.success) {
      toast.error(saved.error);
      setIsConfirmOpen(false);
      return;
    }

    if (shouldSubmit) {
      const submitted = await submitReport(saved.data.id);
      if (!submitted.success) {
        toast.error(submitted.error);
        setIsConfirmOpen(false);
        return;
      }
      toast.success("Report submitted");
    } else {
      toast.success("Report saved");
    }

    setIsConfirmOpen(false);
    router.push("/supervisor/reports");
    router.refresh();
  };

  const runSubmit =
    (shouldSubmit: boolean): SubmitHandler<ReportFormValues> =>
    (values) => {
      setPendingAction(shouldSubmit ? "submit" : "draft");
      startTransition(async () => {
        await submitValues(values, shouldSubmit);
        setPendingAction(null);
      });
    };

  if (sites.length === 0) {
    return (
      <div className="border border-[#222] bg-[#111] p-4 text-sm text-[#666]">
        No active sites are assigned to your account.
      </div>
    );
  }

  return (
    <FormProvider {...methods}>
      <form className="space-y-6 pb-24" onSubmit={handleSubmit(runSubmit(false))}>
        <Tabs.Root
          value={reportType}
          onValueChange={(value) => setValue("reportType", value as ReportType, { shouldDirty: true })}
        >
          <Tabs.List className="flex border-b border-[#222]">
            {[ReportType.DAILY, ReportType.WEEKLY].map((type) => (
              <Tabs.Trigger
                key={type}
                value={type}
                className="border-b border-[#222] px-4 py-3 text-xs uppercase tracking-widest text-[#444] data-[state=active]:border-b-2 data-[state=active]:border-white data-[state=active]:text-white"
              >
                {type}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>

        <section className="border border-[#222] bg-[#111] p-4">
          <h2 className={sectionLabelClass}>HEADER</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label>
              <span className={labelClass}>SITE</span>
              <select {...register("siteId")} className={inputClass}>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className={labelClass}>PROJECT NAME</span>
              <input {...register("projectName")} className={inputClass} />
            </label>
            <label>
              <span className={labelClass}>LOCATION</span>
              <input {...register("location")} className={inputClass} />
            </label>
            <label>
              <span className={labelClass}>DATE</span>
              <input {...register("date")} type="date" className={inputClass} />
            </label>
            {reportType === ReportType.WEEKLY ? (
              <>
                <label>
                  <span className={labelClass}>WEEK START</span>
                  <input {...register("weekStartDate")} type="date" className={inputClass} />
                </label>
                <label>
                  <span className={labelClass}>WEEK END</span>
                  <input {...register("weekEndDate")} type="date" className={inputClass} />
                </label>
              </>
            ) : null}
          </div>
          {errors.siteId || errors.date ? (
            <p className="mt-3 text-sm text-red-400">
              {errors.siteId?.message ?? errors.date?.message}
            </p>
          ) : null}
        </section>

        <section className="border border-[#222] bg-[#111] p-4">
          <h2 className={sectionLabelClass}>WORKS SUMMARY</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label>
              <span className={labelClass}>WORKS PLANNED FOR THE DAY</span>
              <textarea {...register("worksPlanned")} className={`${inputClass} min-h-[100px] resize-y`} />
            </label>
            <label>
              <span className={labelClass}>WORKS COMPLETED ON THE DAY</span>
              <textarea {...register("worksCompleted")} className={`${inputClass} min-h-[100px] resize-y`} />
            </label>
          </div>
        </section>

        <div className="border border-[#222] bg-[#111] p-4">
          <LabourTable />
        </div>
        <div className="border border-[#222] bg-[#111] p-4">
          <PaymentTable />
        </div>
        <div className="border border-[#222] bg-[#111] p-4">
          <MaterialTable />
        </div>

        <section className="grid gap-4 border border-[#222] bg-[#111] p-4 md:grid-cols-2">
          <div>
            <span className={labelClass}>SUPERVISOR NAME</span>
            <p className="text-sm text-[#444]">{supervisorName}</p>
          </div>
          <label>
            <span className={labelClass}>SIGNATURE</span>
            <input className={inputClass} placeholder="TYPE FULL NAME AS SIGNATURE" />
          </label>
        </section>

        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#222] bg-[#0a0a0a] px-6 py-4 lg:left-64">
          <div className="mx-auto flex max-w-7xl justify-between gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 border border-[#222] px-4 py-2 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pendingAction === "draft" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              SAVE AS DRAFT
            </button>
            <ConfirmDialog
              open={isConfirmOpen}
              onOpenChange={setIsConfirmOpen}
              title="Submit report?"
              description="You cannot edit after submission."
              confirmLabel="Submit report"
              loading={pendingAction === "submit"}
              trigger={
                <button
                  type="button"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 bg-white px-4 py-2 text-xs uppercase tracking-widest text-black hover:bg-[#ccc] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {pendingAction === "submit" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  SUBMIT REPORT
                </button>
              }
              onConfirm={() => {
                void handleSubmit(
                  runSubmit(true),
                  () => setIsConfirmOpen(false) // Close dialog on validation error
                )();
              }}
            />
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
