import type { ReportStatus, ReportType, LabourType } from "@prisma/client";

import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/reports/StatusBadge";

export type ReportViewData = {
  id: string;
  projectName: string | null;
  location: string | null;
  worksPlanned: string | null;
  worksCompleted: string | null;
  date: Date;
  reportType: ReportType;
  status: ReportStatus;
  adminNote: string | null;
  approvedAt: Date | null;
  site: { name: string; location: string | null };
  supervisor: { name: string };
  approvedBy: { name: string } | null;
  labourEntries: Array<{
    id: string;
    slNo: number;
    customerName: string | null;
    skilledLabour: number;
    unskilledMale: number;
    unskilledFemale: number;
    workDone: string | null;
    remarks: string | null;
  }>;
  labourPayments: Array<{
    id: string;
    labourType: LabourType;
    itemOfWork: string | null;
    nos: number;
    rate: { toString(): string };
    payment: { toString(): string };
    remarks: string | null;
  }>;
  materialsReceived: Array<{
    id: string;
    slNo: number;
    item: string;
    supplier: string | null;
    qty: string | null;
  }>;
  materialsConsumed: Array<{
    id: string;
    slNo: number;
    item: string;
    consumption: string | null;
    work: string | null;
  }>;
};

function Cell({
  children,
  header = false,
  colSpan,
}: {
  children: React.ReactNode;
  header?: boolean | undefined;
  colSpan?: number | undefined;
}) {
  return (
    <td
      {...(colSpan ? { colSpan } : {})}
      className={
        header
          ? "border border-[#222] bg-[#0a0a0a] p-2 text-xs uppercase tracking-widest text-[#666]"
          : "border border-[#222] p-2 text-sm text-[#ccc]"
      }
    >
      {children}
    </td>
  );
}

export function ReportView({ report }: { report: ReportViewData }) {
  const skilledTotal = report.labourEntries.reduce((sum, entry) => sum + entry.skilledLabour, 0);
  const maleTotal = report.labourEntries.reduce((sum, entry) => sum + entry.unskilledMale, 0);
  const femaleTotal = report.labourEntries.reduce((sum, entry) => sum + entry.unskilledFemale, 0);
  const paymentTotal = report.labourPayments.reduce((sum, payment) => sum + Number(payment.payment), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-widest text-[#666]">{report.reportType} REPORT</p>
        <StatusBadge status={report.status} />
      </div>

      {report.status === "APPROVED" && report.approvedBy ? (
        <p className="text-xs uppercase tracking-widest text-[#666]">
          APPROVED BY {report.approvedBy.name} ON{" "}
          {report.approvedAt ? formatDateTime(report.approvedAt) : "-"}
        </p>
      ) : null}

      <div className="overflow-x-auto border border-[#222] bg-[#111] p-4">
        <table className="w-full min-w-[760px] border-collapse">
          <tbody>
            <tr><Cell header colSpan={4}><div className="text-center text-white">SITE REPORT</div></Cell></tr>
            <tr><Cell header>PROJECT NAME</Cell><Cell colSpan={3}>{report.projectName ?? "-"}</Cell></tr>
            <tr>
              <Cell header>SITE</Cell><Cell>{report.site.name}</Cell>
              <Cell header>DATE</Cell><Cell>{formatDate(report.date)}</Cell>
            </tr>
            <tr><Cell header>LOCATION</Cell><Cell colSpan={3}>{report.location ?? report.site.location ?? "-"}</Cell></tr>
          </tbody>
        </table>

        <table className="mt-4 w-full min-w-[760px] border-collapse">
          <tbody>
            <tr><Cell header>WORKS PLANNED FOR THE DAY</Cell><Cell header>WORKS COMPLETED</Cell></tr>
            <tr>
              <Cell><div className="min-h-28">{report.worksPlanned ?? "-"}</div></Cell>
              <Cell><div className="min-h-28">{report.worksCompleted ?? "-"}</div></Cell>
            </tr>
          </tbody>
        </table>

        <table className="mt-4 w-full min-w-[980px] border-collapse">
          <tbody>
            <tr><Cell header colSpan={7}>LABOUR ATTENDANCE</Cell></tr>
            <tr>
              {["SL.NO", "CUSTOMER'S NAME", "SKILLED", "UNSKILLED (M)", "UNSKILLED (F)", "WORK DONE", "REMARKS"].map((head) => (
                <Cell key={head} header>{head}</Cell>
              ))}
            </tr>
            {report.labourEntries.map((entry) => (
              <tr key={entry.id}>
                <Cell>{entry.slNo}</Cell>
                <Cell>{entry.customerName ?? "-"}</Cell>
                <Cell>{entry.skilledLabour}</Cell>
                <Cell>{entry.unskilledMale}</Cell>
                <Cell>{entry.unskilledFemale}</Cell>
                <Cell>{entry.workDone ?? "-"}</Cell>
                <Cell>{entry.remarks ?? "-"}</Cell>
              </tr>
            ))}
            <tr>
              <Cell header colSpan={2}>TOTAL</Cell>
              <Cell>{skilledTotal}</Cell>
              <Cell>{maleTotal}</Cell>
              <Cell>{femaleTotal}</Cell>
              <Cell colSpan={2}>-</Cell>
            </tr>
          </tbody>
        </table>

        <table className="mt-4 w-full min-w-[860px] border-collapse">
          <tbody>
            <tr><Cell header colSpan={7}>PAYMENT DETAILS</Cell></tr>
            <tr>
              {["SL.NO", "LABOURS", "ITEM OF WORK", "NOS", "RATE", "PAYMENT", "REMARKS"].map((head) => (
                <Cell key={head} header>{head}</Cell>
              ))}
            </tr>
            {report.labourPayments.map((payment, index) => (
              <tr key={payment.id}>
                <Cell>{index + 1}</Cell>
                <Cell>{payment.labourType}</Cell>
                <Cell>{payment.itemOfWork ?? "-"}</Cell>
                <Cell>{payment.nos}</Cell>
                <Cell>{formatCurrency(Number(payment.rate))}</Cell>
                <Cell>{formatCurrency(Number(payment.payment))}</Cell>
                <Cell>{payment.remarks ?? "-"}</Cell>
              </tr>
            ))}
            <tr><Cell header colSpan={5}>TOTAL</Cell><Cell>{formatCurrency(paymentTotal)}</Cell><Cell>-</Cell></tr>
          </tbody>
        </table>

        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <table className="w-full min-w-[620px] border-collapse">
            <tbody>
              <tr><Cell header colSpan={4}>MATERIAL RECEIVED</Cell></tr>
              <tr>{["SL.NO", "ITEMS", "SUPPLIER", "QTY"].map((head) => <Cell key={head} header>{head}</Cell>)}</tr>
              {report.materialsReceived.map((material) => (
                <tr key={material.id}>
                  <Cell>{material.slNo}</Cell><Cell>{material.item}</Cell><Cell>{material.supplier ?? "-"}</Cell><Cell>{material.qty ?? "-"}</Cell>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="w-full min-w-[620px] border-collapse">
            <tbody>
              <tr><Cell header colSpan={4}>MATERIAL CONSUMPTION</Cell></tr>
              <tr>{["SL.NO", "ITEM", "CONS.", "WORK"].map((head) => <Cell key={head} header>{head}</Cell>)}</tr>
              {report.materialsConsumed.map((material) => (
                <tr key={material.id}>
                  <Cell>{material.slNo}</Cell><Cell>{material.item}</Cell><Cell>{material.consumption ?? "-"}</Cell><Cell>{material.work ?? "-"}</Cell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 text-sm text-[#ccc]">
          <div>Name of Supervisor: {report.supervisor.name}</div>
          <div className="text-right">Signature: __________________</div>
        </div>
      </div>
    </div>
  );
}
