import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReportStatus } from "@prisma/client";

import { getReportById } from "@/actions/report.actions";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { ConfirmApproveButton, RejectReportDialog } from "@/components/admin/AdminActions";

type ReportDetailProps = {
  params: { reportId: string };
};

function Cell({ children, header = false, colSpan }: { children: React.ReactNode; header?: boolean; colSpan?: number }) {
  return (
    <td
      colSpan={colSpan}
      className={
        header
          ? "border border-[#222] bg-[#1a1a1a] p-2 text-xs uppercase tracking-widest text-[#666] whitespace-nowrap"
          : "border border-[#222] p-2 text-sm text-[#ccc]"
      }
    >
      {children}
    </td>
  );
}

function ScrollableTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="-mx-4 px-4 overflow-x-auto md:mx-0 md:px-0">
      <div className="min-w-[600px]">
        {children}
      </div>
    </div>
  );
}

export default async function ReportDetailPage({ params }: ReportDetailProps) {
  const result = await getReportById(params.reportId);
  if (!result.success) {
    return <p className="text-sm text-[#666]">{result.error}</p>;
  }

  const report = result.data;
  const skilledTotal = report.labourEntries.reduce((sum, entry) => sum + entry.skilledLabour, 0);
  const maleTotal = report.labourEntries.reduce((sum, entry) => sum + entry.unskilledMale, 0);
  const femaleTotal = report.labourEntries.reduce((sum, entry) => sum + entry.unskilledFemale, 0);
  const paymentTotal = report.labourPayments.reduce((sum, payment) => sum + Number(payment.payment), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-[#222] pb-4">
        <Link href="/admin/reports" className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#666] hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          REPORTS
        </Link>
        {report.status === ReportStatus.SUBMITTED ? (
          <div className="flex gap-2">
            <ConfirmApproveButton reportId={report.id} />
            <RejectReportDialog reportId={report.id} />
          </div>
        ) : null}
      </div>

      {report.status === ReportStatus.REJECTED && report.adminNote ? (
        <div className="border border-[#333] bg-[#0a0a0a] p-3 text-sm text-[#888]">
          {report.adminNote}
        </div>
      ) : null}

      {report.status === ReportStatus.APPROVED && report.approvedBy ? (
        <p className="text-xs uppercase tracking-widest text-[#666]">
          APPROVED BY {report.approvedBy.name} ON {report.approvedAt ? formatDateTime(report.approvedAt) : "-"}
        </p>
      ) : null}

      <div className="border border-[#222] bg-[#111] p-4 overflow-hidden">
        <ScrollableTable>
          <table className="w-full border-collapse">
            <tbody>
              <tr><Cell header colSpan={4}><div className="text-center text-white">DAILY SITE REPORTS</div></Cell></tr>

              <tr><Cell header>LOCATION</Cell><Cell>{report.location ?? report.site.location ?? "-"}</Cell><Cell header>DATE</Cell><Cell>{formatDate(report.date)}</Cell></tr>
            </tbody>
          </table>
        </ScrollableTable>

        <ScrollableTable>
          <table className="mt-4 w-full border-collapse">
            <tbody>
              <tr><Cell header>WORKS PLANNED FOR THE DAY</Cell><Cell header>WORKS COMPLETED</Cell></tr>
              <tr>
                <Cell><div className="min-h-28">{report.worksPlanned ?? "-"}</div></Cell>
                <Cell><div className="min-h-28">{report.worksCompleted ?? "-"}</div></Cell>
              </tr>
            </tbody>
          </table>
        </ScrollableTable>

        <ScrollableTable>
          <table className="mt-4 w-full border-collapse">
            <tbody>
              <tr><Cell header colSpan={7}>LABOUR ATTENDANCE</Cell></tr>
              <tr>
                {["SL.NO", "CUSTOMER'S NAME", "SKILLED", "UNSKILLED (M)", "UNSKILLED (F)", "PARTICULARS OF WORK DONE", "REMARKS"].map((head) => <Cell key={head} header>{head}</Cell>)}
              </tr>
              {report.labourEntries.map((entry) => (
                <tr key={entry.id}>
                  <Cell>{entry.slNo}</Cell><Cell>{entry.customerName ?? "-"}</Cell><Cell>{entry.skilledLabour}</Cell><Cell>{entry.unskilledMale}</Cell><Cell>{entry.unskilledFemale}</Cell><Cell>{entry.workDone ?? "-"}</Cell><Cell>{entry.remarks ?? "-"}</Cell>
                </tr>
              ))}
              <tr><Cell header colSpan={2}>TOTAL</Cell><Cell>{skilledTotal}</Cell><Cell>{maleTotal}</Cell><Cell>{femaleTotal}</Cell><Cell colSpan={2}>-</Cell></tr>
            </tbody>
          </table>
        </ScrollableTable>

        <ScrollableTable>
          <table className="mt-4 w-full border-collapse">
            <tbody>
              <tr><Cell header colSpan={7}>PAYMENT DETAILS</Cell></tr>
              <tr>{["SL.NO", "ITEM OF WORK", "NOS", "RATE", "PAYMENT", "REMARKS"].map((head) => <Cell key={head} header>{head}</Cell>)}</tr>
              {report.labourPayments.map((payment, index) => (
                <tr key={payment.id}>
                  <Cell>{index + 1}</Cell><Cell>{payment.itemOfWork ?? "-"}</Cell><Cell>{payment.nos}</Cell><Cell>{formatCurrency(Number(payment.rate))}</Cell><Cell>{formatCurrency(Number(payment.payment))}</Cell><Cell>{payment.remarks ?? "-"}</Cell>
                </tr>
              ))}
              <tr><Cell header colSpan={4}>TOTAL</Cell><Cell>{formatCurrency(paymentTotal)}</Cell><Cell>-</Cell></tr>
            </tbody>
          </table>
        </ScrollableTable>

        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          <ScrollableTable>
            <table className="w-full border-collapse">
              <tbody>
                <tr><Cell header colSpan={4}>MATERIAL RECEIVED</Cell></tr>
                <tr>{["SL.NO", "ITEMS", "SUPPLIER", "QTY"].map((head) => <Cell key={head} header>{head}</Cell>)}</tr>
                {report.materialsReceived.map((material) => (
                  <tr key={material.id}><Cell>{material.slNo}</Cell><Cell>{material.item}</Cell><Cell>{material.supplier ?? "-"}</Cell><Cell>{material.qty ?? "-"}</Cell></tr>
                ))}
              </tbody>
            </table>
          </ScrollableTable>
          <ScrollableTable>
            <table className="w-full border-collapse">
              <tbody>
                <tr><Cell header colSpan={4}>MATERIAL CONSUMPTION</Cell></tr>
                <tr>{["SL.NO", "ITEM", "CONS.", "WORK"].map((head) => <Cell key={head} header>{head}</Cell>)}</tr>
                {report.materialsConsumed.map((material) => (
                  <tr key={material.id}><Cell>{material.slNo}</Cell><Cell>{material.item}</Cell><Cell>{material.consumption ?? "-"}</Cell><Cell>{material.work ?? "-"}</Cell></tr>
                ))}
              </tbody>
            </table>
          </ScrollableTable>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 text-sm text-[#ccc] sm:grid-cols-2">
          <div>Name of Supervisor: {report.supervisor.name}</div>
          <div className="sm:text-right">Signature: __________________</div>
        </div>
      </div>
    </div>
  );
}

