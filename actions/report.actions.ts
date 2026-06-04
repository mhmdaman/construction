"use server";

import { Prisma, ReportStatus, Role } from "@prisma/client";

import { db } from "@/lib/db";
import { rejectReportSchema, reportFiltersSchema, reportSchema } from "@/lib/validations";

import { fail, ok, parseInput, requireOrgId, requireSession, revalidateApp } from "./_utils";

const reportRevalidatePaths = [
  "/",
  "/admin/dashboard",
  "/admin/reports",
  "/supervisor/dashboard",
  "/supervisor/reports",
];

const reportInclude = {
  site: true,
  supervisor: {
    select: { id: true, name: true, email: true, role: true, orgId: true },
  },
  approvedBy: {
    select: { id: true, name: true, email: true, role: true },
  },
  labourEntries: { orderBy: { slNo: "asc" } },
  labourPayments: { orderBy: { id: "asc" } },
  materialsReceived: { orderBy: { slNo: "asc" } },
  materialsConsumed: { orderBy: { slNo: "asc" } },
} satisfies Prisma.ReportInclude;

function startOfTodayOffset(daysBack: number) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysBack);
  return date;
}

function monthStartOffset(monthsBack: number) {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  date.setMonth(date.getMonth() - monthsBack);
  return date;
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function monthKey(date: Date) {
  return date.toISOString().slice(0, 7);
}

async function verifySupervisorAssigned(siteId: string, supervisorId: string) {
  const assignment = await db.siteSupervisor.findUnique({
    where: { siteId_supervisorId: { siteId, supervisorId } },
    include: { site: { select: { orgId: true, isActive: true } } },
  });

  if (!assignment || !assignment.site.isActive) return fail("You are not assigned to this site");
  return ok(assignment.site.orgId);
}

function childCreateData(input: Prisma.ReportCreateInput) {
  return input;
}

type ReportFormInput = ReturnType<typeof reportSchema.parse>;

function labourEntryData(input: ReportFormInput) {
  return input.labourEntries.map((entry) => ({
    slNo: entry.slNo,
    customerName: entry.customerName ?? null,
    skilledLabour: entry.skilledLabour,
    unskilledMale: entry.unskilledMale,
    unskilledFemale: entry.unskilledFemale,
    workDone: entry.workDone ?? null,
    remarks: entry.remarks ?? null,
  }));
}

function labourPaymentData(input: ReportFormInput) {
  return input.labourPayments.map((payment) => ({
    labourType: payment.labourType,
    itemOfWork: payment.itemOfWork ?? null,
    nos: payment.nos,
    rate: payment.rate,
    payment: payment.payment,
    remarks: payment.remarks ?? null,
  }));
}

function hasValue(value: unknown) {
  return value !== undefined && value !== null && String(value).trim().length > 0;
}

function materialReceivedData(input: ReportFormInput) {
  return input.materialsReceived
    .filter((material) => hasValue(material.item) || hasValue(material.supplier) || hasValue(material.qty))
    .map((material) => ({
      slNo: material.slNo,
      item: material.item ?? "",
      supplier: material.supplier ?? null,
      qty: material.qty ?? null,
    }));
}

function materialConsumedData(input: ReportFormInput) {
  return input.materialsConsumed
    .filter((material) => hasValue(material.item) || hasValue(material.consumption) || hasValue(material.work))
    .map((material) => ({
      slNo: material.slNo,
      item: material.item ?? "",
      consumption: material.consumption ?? null,
      work: material.work ?? null,
    }));
}

function revalidateReport(reportId?: string) {
  revalidateApp(
    reportId
      ? [
          ...reportRevalidatePaths,
          `/admin/reports/${reportId}`,
          `/supervisor/reports/${reportId}`,
        ]
      : reportRevalidatePaths,
  );
}

export async function createReport(formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.SUPERVISOR]);
  if (!session.success) return session;

  const input = parseInput(reportSchema, formData);
  if (!input.success) return input;

  const assigned = await verifySupervisorAssigned(input.data.siteId, session.data.user.id);
  if (!assigned.success) return assigned;

  const materialsReceived = materialReceivedData(input.data);
  const materialsConsumed = materialConsumedData(input.data);

  const report = await db.$transaction((tx) =>
    tx.report.create({
      data: childCreateData({
        orgId: assigned.data,
        site: { connect: { id: input.data.siteId } },
        supervisor: { connect: { id: session.data.user.id } },
        reportType: input.data.reportType,
        status: ReportStatus.DRAFT,
        date: input.data.date,
        weekStartDate: input.data.weekStartDate ?? null,
        weekEndDate: input.data.weekEndDate ?? null,
        projectName: input.data.projectName ?? null,
        location: input.data.location ?? null,
        worksPlanned: input.data.worksPlanned ?? null,
        worksCompleted: input.data.worksCompleted ?? null,
        labourEntries: { createMany: { data: labourEntryData(input.data) } },
        labourPayments: { createMany: { data: labourPaymentData(input.data) } },
        ...(materialsReceived.length
          ? { materialsReceived: { createMany: { data: materialsReceived } } }
          : {}),
        ...(materialsConsumed.length
          ? { materialsConsumed: { createMany: { data: materialsConsumed } } }
          : {}),
      }),
      include: reportInclude,
    }),
  );

  revalidateReport(report.id);
  return ok(report);
}

export async function updateReport(reportId: string, formData: FormData | Record<string, unknown>) {
  const session = await requireSession([Role.SUPERVISOR]);
  if (!session.success) return session;

  const input = parseInput(reportSchema, formData);
  if (!input.success) return input;

  const existing = await db.report.findUnique({
    where: { id: reportId },
    select: { id: true, status: true, supervisorId: true },
  });
  if (!existing) return fail("Report not found");
  if (existing.supervisorId !== session.data.user.id) return fail("Report not found");
  if (existing.status !== ReportStatus.DRAFT && existing.status !== ReportStatus.REJECTED) {
    return fail("Only draft or rejected reports can be updated");
  }

  const assigned = await verifySupervisorAssigned(input.data.siteId, session.data.user.id);
  if (!assigned.success) return assigned;

  const materialsReceived = materialReceivedData(input.data);
  const materialsConsumed = materialConsumedData(input.data);

  const report = await db.$transaction(async (tx) => {
    await tx.labourEntry.deleteMany({ where: { reportId } });
    await tx.labourPayment.deleteMany({ where: { reportId } });
    await tx.materialReceived.deleteMany({ where: { reportId } });
    await tx.materialConsumed.deleteMany({ where: { reportId } });

    return tx.report.update({
      where: { id: reportId },
      data: {
        orgId: assigned.data,
        siteId: input.data.siteId,
        reportType: input.data.reportType,
        status: ReportStatus.DRAFT,
        date: input.data.date,
        weekStartDate: input.data.weekStartDate ?? null,
        weekEndDate: input.data.weekEndDate ?? null,
        projectName: input.data.projectName ?? null,
        location: input.data.location ?? null,
        worksPlanned: input.data.worksPlanned ?? null,
        worksCompleted: input.data.worksCompleted ?? null,
        adminNote: null,
        labourEntries: { createMany: { data: labourEntryData(input.data) } },
        labourPayments: { createMany: { data: labourPaymentData(input.data) } },
        ...(materialsReceived.length
          ? { materialsReceived: { createMany: { data: materialsReceived } } }
          : {}),
        ...(materialsConsumed.length
          ? { materialsConsumed: { createMany: { data: materialsConsumed } } }
          : {}),
      },
      include: reportInclude,
    });
  });

  revalidateReport(reportId);
  return ok(report);
}

export async function submitReport(reportId: string) {
  const session = await requireSession([Role.SUPERVISOR]);
  if (!session.success) return session;

  const report = await db.report.findUnique({
    where: { id: reportId },
    select: {
      status: true,
      supervisorId: true,
      _count: { select: { labourEntries: true } },
    },
  });
  if (!report || report.supervisorId !== session.data.user.id) return fail("Report not found");
  if (report.status !== ReportStatus.DRAFT) return fail("Only draft reports can be submitted");
  if (report._count.labourEntries < 1) {
    return fail("Add at least one labour entry before submitting");
  }

  const updated = await db.report.update({
    where: { id: reportId },
    data: { status: ReportStatus.SUBMITTED },
    include: reportInclude,
  });

  revalidateReport(reportId);
  return ok(updated);
}

export async function approveReport(reportId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  const orgId = requireOrgId(session.data);
  if (!orgId.success) return orgId;

  const report = await db.report.findFirst({
    where: { id: reportId, orgId: orgId.data },
    select: { status: true },
  });
  if (!report) return fail("Report not found");
  if (report.status !== ReportStatus.SUBMITTED) {
    return fail("Only submitted reports can be approved");
  }

  const updated = await db.report.update({
    where: { id: reportId },
    data: {
      status: ReportStatus.APPROVED,
      approvedById: session.data.user.id,
      approvedAt: new Date(),
      adminNote: null,
    },
    include: reportInclude,
  });

  revalidateReport(reportId);
  return ok(updated);
}

export async function rejectReport(reportId: string, note: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  const orgId = requireOrgId(session.data);
  if (!orgId.success) return orgId;

  const input = parseInput(rejectReportSchema, { note });
  if (!input.success) return input;

  const report = await db.report.findFirst({
    where: { id: reportId, orgId: orgId.data },
    select: { status: true },
  });
  if (!report) return fail("Report not found");
  if (report.status !== ReportStatus.SUBMITTED) {
    return fail("Only submitted reports can be rejected");
  }

  const updated = await db.report.update({
    where: { id: reportId },
    data: {
      status: ReportStatus.REJECTED,
      adminNote: input.data.note,
      approvedById: null,
      approvedAt: null,
    },
    include: reportInclude,
  });

  revalidateReport(reportId);
  return ok(updated);
}

export async function getReportById(reportId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN, Role.SUPERVISOR]);
  if (!session.success) return session;

  const report = await db.report.findUnique({
    where: { id: reportId },
    include: reportInclude,
  });
  if (!report) return fail("Report not found");

  if (session.data.user.role === Role.ADMIN && report.orgId !== session.data.user.orgId) {
    return fail("Report not found");
  }
  if (
    session.data.user.role === Role.SUPERVISOR &&
    report.supervisorId !== session.data.user.id
  ) {
    return fail("Report not found");
  }

  return ok(report);
}

export async function getReportsByOrg(
  orgId: string,
  filters: FormData | Record<string, unknown> = {},
) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  if (session.data.user.role === Role.ADMIN && session.data.user.orgId !== orgId) {
    return fail("You do not have access to this organisation");
  }

  const input = parseInput(reportFiltersSchema, filters);
  if (!input.success) return input;

  const where: Prisma.ReportWhereInput = {
    orgId,
    ...(input.data.siteId ? { siteId: input.data.siteId } : {}),
    ...(input.data.supervisorId ? { supervisorId: input.data.supervisorId } : {}),
    ...(input.data.status ? { status: input.data.status } : {}),
    ...(input.data.reportType ? { reportType: input.data.reportType } : {}),
    ...(input.data.dateFrom || input.data.dateTo
      ? {
          date: {
            ...(input.data.dateFrom ? { gte: input.data.dateFrom } : {}),
            ...(input.data.dateTo ? { lte: input.data.dateTo } : {}),
          },
        }
      : {}),
    ...(input.data.search
      ? {
          OR: [
            { projectName: { contains: input.data.search, mode: "insensitive" } },
            { supervisor: { name: { contains: input.data.search, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const reports = await db.report.findMany({
    where,
    orderBy: { date: "desc" },
    include: reportInclude,
  });

  return ok(reports);
}

export async function getReportsBySupervisor(supervisorId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN, Role.SUPERVISOR]);
  if (!session.success) return session;

  if (
    session.data.user.role === Role.SUPERVISOR &&
    session.data.user.id !== supervisorId
  ) {
    return fail("You can only access your own reports");
  }

  if (session.data.user.role === Role.ADMIN) {
    const targetUser = await db.user.findUnique({
      where: { id: supervisorId },
      select: { orgId: true },
    });
    if (!targetUser || targetUser.orgId !== session.data.user.orgId) {
      return fail("You can only access reports from your own organisation");
    }
  }

  const reports = await db.report.findMany({
    where: { supervisorId },
    orderBy: { date: "desc" },
    include: reportInclude,
  });

  return ok(reports);
}

export async function getDashboardStats(orgId: string) {
  const session = await requireSession([Role.SUPER_ADMIN, Role.ADMIN]);
  if (!session.success) return session;

  if (session.data.user.role === Role.ADMIN && session.data.user.orgId !== orgId) {
    return fail("You do not have access to this organisation");
  }

  const sevenDaysAgo = startOfTodayOffset(6);
  const weekStart = startOfTodayOffset(6);

  const [
    pendingCount,
    approvedThisWeek,
    rejectedCount,
    totalSites,
    lastSevenReports,
    statusGroups,
  ] = await Promise.all([
    db.report.count({ where: { orgId, status: ReportStatus.SUBMITTED } }),
    db.report.count({
      where: {
        orgId,
        status: ReportStatus.APPROVED,
        approvedAt: { gte: weekStart },
      },
    }),
    db.report.count({ where: { orgId, status: ReportStatus.REJECTED } }),
    db.site.count({ where: { orgId } }),
    db.report.findMany({
      where: { orgId, createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    }),
    db.report.groupBy({
      by: ["status"],
      where: { orgId },
      _count: { status: true },
    }),
  ]);

  const reportsPerDay = Array.from({ length: 7 }).map((_, index) => {
    const date = startOfTodayOffset(6 - index);
    const key = dateKey(date);
    return {
      date: key,
      count: lastSevenReports.filter((report) => dateKey(report.createdAt) === key).length,
    };
  });

  const statusBreakdown = Object.values(ReportStatus).map((status) => ({
    status,
    count: statusGroups.find((group) => group.status === status)?._count.status ?? 0,
  }));

  return ok({
    pendingCount,
    approvedThisWeek,
    rejectedCount,
    totalSites,
    reportsPerDay,
    statusBreakdown,
  });
}

export async function getPlatformStats() {
  const session = await requireSession([Role.SUPER_ADMIN]);
  if (!session.success) return session;

  const sixMonthsAgo = monthStartOffset(5);
  const [totalOrgs, totalUsers, totalReports, totalSites, reports] = await Promise.all([
    db.organisation.count(),
    db.user.count(),
    db.report.count(),
    db.site.count(),
    db.report.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    }),
  ]);

  const reportsPerMonth = Array.from({ length: 6 }).map((_, index) => {
    const date = monthStartOffset(5 - index);
    const key = monthKey(date);
    return {
      month: key,
      count: reports.filter((report) => monthKey(report.createdAt) === key).length,
    };
  });

  return ok({
    totalOrgs,
    totalUsers,
    totalReports,
    totalSites,
    reportsPerMonth,
  });
}
