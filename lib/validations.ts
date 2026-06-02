import { LabourType, ReportStatus, ReportType, Role } from "@prisma/client";
import { z } from "zod";

const optionalString = z
  .union([z.string().trim().min(1), z.literal("")])
  .optional()
  .transform((value) => (value === "" ? undefined : value));

const requiredString = (label: string) =>
  z.string({ required_error: `${label} is required` }).trim().min(1, `${label} is required`);

const numericString = z.union([z.string(), z.number()]);

const intField = (label: string) =>
  z.coerce.number({ required_error: `${label} is required` }).int().min(0);

const decimalField = (label: string) =>
  z.coerce.number({ required_error: `${label} is required` }).min(0);

const jsonArray = <T extends z.ZodTypeAny>(schema: T) =>
  z
    .union([
      z.array(schema),
      z
        .string()
        .transform((value, ctx) => {
          try {
            return JSON.parse(value) as unknown;
          } catch {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Invalid JSON array",
            });
            return z.NEVER;
          }
        })
        .pipe(z.array(schema)),
    ])
    .default([]);

export const loginSchema = z.object({
  email: requiredString("Email").email("Invalid email address").transform((email) => email.toLowerCase()),
  password: requiredString("Password"),
});

export const createOrgSchema = z.object({
  name: requiredString("Organisation name"),
  address: optionalString,
  logoUrl: optionalString,
});

const userBaseSchema = z.object({
  name: requiredString("Name"),
  email: requiredString("Email").email("Invalid email address").transform((email) => email.toLowerCase()),
  password: requiredString("Password").min(8, "Password must be at least 8 characters"),
  role: z.nativeEnum(Role),
  orgId: optionalString,
});

function requireOrgForNonSuperAdmin(
  data: { role: Role; orgId?: string | undefined },
  ctx: z.RefinementCtx,
) {
    if (data.role !== Role.SUPER_ADMIN && !data.orgId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Organisation is required",
        path: ["orgId"],
      });
    }
}

export const createUserSchema = userBaseSchema.superRefine(requireOrgForNonSuperAdmin);

export const updateUserSchema = userBaseSchema
  .omit({ password: true })
  .extend({ password: z.string().trim().min(8).optional() })
  .superRefine(requireOrgForNonSuperAdmin);

export const createSiteSchema = z.object({
  name: requiredString("Site name"),
  location: optionalString,
  orgId: optionalString,
});

export const reportHeaderSchema = z.object({
  projectName: optionalString,
  location: optionalString,
  worksPlanned: optionalString,
  worksCompleted: optionalString,
  siteId: requiredString("Site"),
  date: z.coerce.date({ required_error: "Report date is required" }),
  reportType: z.nativeEnum(ReportType),
  weekStartDate: z.coerce.date().optional(),
  weekEndDate: z.coerce.date().optional(),
});

export const labourEntrySchema = z.object({
  slNo: intField("Serial number"),
  customerName: optionalString,
  skilledLabour: intField("Skilled labour"),
  unskilledMale: intField("Unskilled male labour"),
  unskilledFemale: intField("Unskilled female labour"),
  workDone: optionalString,
  remarks: optionalString,
});

export const labourPaymentSchema = z.object({
  labourType: z.nativeEnum(LabourType),
  itemOfWork: optionalString,
  nos: intField("Nos"),
  rate: decimalField("Rate"),
  payment: decimalField("Payment"),
  remarks: optionalString,
});

export const materialReceivedSchema = z.object({
  slNo: intField("Serial number"),
  item: requiredString("Item"),
  supplier: optionalString,
  qty: numericString.optional().transform((value) => (value === undefined ? undefined : String(value))),
});

export const materialConsumedSchema = z.object({
  slNo: intField("Serial number"),
  item: requiredString("Item"),
  consumption: numericString.optional().transform((value) => (value === undefined ? undefined : String(value))),
  work: optionalString,
});

export const reportSchema = reportHeaderSchema.extend({
  labourEntries: jsonArray(labourEntrySchema),
  labourPayments: jsonArray(labourPaymentSchema),
  materialsReceived: jsonArray(materialReceivedSchema),
  materialsConsumed: jsonArray(materialConsumedSchema),
});

export const reportFiltersSchema = z.object({
  siteId: optionalString,
  supervisorId: optionalString,
  status: z.nativeEnum(ReportStatus).optional(),
  reportType: z.nativeEnum(ReportType).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  search: optionalString,
});

export const rejectReportSchema = z.object({
  note: requiredString("Rejection note").min(10, "Rejection note must be at least 10 characters"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: requiredString("Current password"),
    newPassword: requiredString("New password").min(8, "New password must be at least 8 characters"),
    confirmPassword: requiredString("Confirm password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type CreateOrgInput = z.infer<typeof createOrgSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type CreateSiteInput = z.infer<typeof createSiteSchema>;
export type ReportInput = z.infer<typeof reportSchema>;
export type ReportFiltersInput = z.infer<typeof reportFiltersSchema>;
