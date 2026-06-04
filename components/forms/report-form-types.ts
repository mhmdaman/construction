import { LabourType, ReportType } from "@prisma/client";

export const WORK_TYPES = [
  "Carpentry",
  "Welding",
  "Piling",
  "Cleaning",
  "Masonry",
  "Plumbing",
  "Electrical",
  "Painting",
  "Steel Fixing",
  "Shuttering",
  "Concrete Work",
  "Excavation",
  "Tiling",
  "Scaffolding",
  "Other",
] as const;

export type SiteOption = {
  id: string;
  name: string;
  location: string | null;
};

export type LabourEntryForm = {
  slNo: number;
  customerName?: string | undefined;
  skilledLabour: number;
  unskilledMale: number;
  unskilledFemale: number;
  workDone?: string | undefined;
  remarks?: string | undefined;
};

export type LabourPaymentForm = {
  labourType: LabourType;
  itemOfWork?: string | undefined;
  nos: number;
  rate: number;
  payment: number;
  remarks?: string | undefined;
};

export type MaterialReceivedForm = {
  slNo: number;
  item: string;
  supplier?: string | undefined;
  qty?: string | undefined;
};

export type MaterialConsumedForm = {
  slNo: number;
  item: string;
  consumption?: string | undefined;
  work?: string | undefined;
};

export type ReportFormValues = {
  projectName?: string | undefined;
  location?: string | undefined;
  worksPlanned?: string | undefined;
  worksCompleted?: string | undefined;
  siteId: string;
  date: string;
  reportType: ReportType;
  weekStartDate?: string | undefined;
  weekEndDate?: string | undefined;
  labourEntries: LabourEntryForm[];
  labourPayments: LabourPaymentForm[];
  materialsReceived: MaterialReceivedForm[];
  materialsConsumed: MaterialConsumedForm[];
};

export type ReportFormReport = {
  id: string;
  projectName: string | null;
  location: string | null;
  worksPlanned: string | null;
  worksCompleted: string | null;
  siteId: string;
  date: Date;
  reportType: ReportType;
  weekStartDate: Date | null;
  weekEndDate: Date | null;
  labourEntries: Array<{
    slNo: number;
    customerName: string | null;
    skilledLabour: number;
    unskilledMale: number;
    unskilledFemale: number;
    workDone: string | null;
    remarks: string | null;
  }>;
  labourPayments: Array<{
    labourType: LabourType;
    itemOfWork: string | null;
    nos: number;
    rate: { toString(): string };
    payment: { toString(): string };
    remarks: string | null;
  }>;
  materialsReceived: Array<{
    slNo: number;
    item: string;
    supplier: string | null;
    qty: string | null;
  }>;
  materialsConsumed: Array<{
    slNo: number;
    item: string;
    consumption: string | null;
    work: string | null;
  }>;
};

function dateInputValue(date: Date | null | undefined) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export const emptyLabourEntry = (slNo = 1): LabourEntryForm => ({
  slNo,
  customerName: WORK_TYPES[0],
  skilledLabour: 0,
  unskilledMale: 0,
  unskilledFemale: 0,
  workDone: "",
  remarks: "",
});

export const emptyMaterialReceived = (slNo = 1): MaterialReceivedForm => ({
  slNo,
  item: "",
  supplier: "",
  qty: "",
});

export const emptyMaterialConsumed = (slNo = 1): MaterialConsumedForm => ({
  slNo,
  item: "",
  consumption: "",
  work: "",
});

export const emptyLabourPayment = (): LabourPaymentForm => ({
  labourType: LabourType.OTHER,
  itemOfWork: WORK_TYPES[0],
  nos: 0,
  rate: 0,
  payment: 0,
  remarks: "",
});

export function reportDefaultValues(
  sites: SiteOption[],
  report?: ReportFormReport | undefined,
): ReportFormValues {
  if (!report) {
    return {
      projectName: "",
      location: sites[0]?.location ?? "",
      worksPlanned: "",
      worksCompleted: "",
      siteId: sites[0]?.id ?? "",
      date: dateInputValue(new Date()),
      reportType: ReportType.DAILY,
      weekStartDate: "",
      weekEndDate: "",
      labourEntries: [emptyLabourEntry()],
      labourPayments: [emptyLabourPayment()],
      materialsReceived: [emptyMaterialReceived()],
      materialsConsumed: [emptyMaterialConsumed()],
    };
  }

  return {
    projectName: report.projectName ?? "",
    location: report.location ?? "",
    worksPlanned: report.worksPlanned ?? "",
    worksCompleted: report.worksCompleted ?? "",
    siteId: report.siteId,
    date: dateInputValue(report.date),
    reportType: report.reportType,
    weekStartDate: dateInputValue(report.weekStartDate),
    weekEndDate: dateInputValue(report.weekEndDate),
    labourEntries: report.labourEntries.length
      ? report.labourEntries.map((entry, index) => ({
          slNo: index + 1,
          customerName: entry.customerName ?? WORK_TYPES[0],
          skilledLabour: entry.skilledLabour,
          unskilledMale: entry.unskilledMale,
          unskilledFemale: entry.unskilledFemale,
          workDone: entry.workDone ?? "",
          remarks: entry.remarks ?? "",
        }))
      : [emptyLabourEntry()],
    labourPayments: report.labourPayments.length
      ? report.labourPayments.map((payment) => ({
          labourType: payment.labourType,
          itemOfWork: payment.itemOfWork ?? WORK_TYPES[0],
          nos: payment.nos,
          rate: Number(payment.rate),
          payment: Number(payment.payment),
          remarks: payment.remarks ?? "",
        }))
      : [emptyLabourPayment()],
    materialsReceived: report.materialsReceived.length
      ? report.materialsReceived.map((material, index) => ({
          slNo: index + 1,
          item: material.item,
          supplier: material.supplier ?? "",
          qty: material.qty ?? "",
        }))
      : [emptyMaterialReceived()],
    materialsConsumed: report.materialsConsumed.length
      ? report.materialsConsumed.map((material, index) => ({
          slNo: index + 1,
          item: material.item,
          consumption: material.consumption ?? "",
          work: material.work ?? "",
        }))
      : [emptyMaterialConsumed()],
  };
}
