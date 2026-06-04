"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, forwardRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Eye, Loader2, Pencil, Power, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { Role } from "@prisma/client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { approveReport, rejectReport } from "@/actions/report.actions";
import {
  assignSupervisors,
  createSite,
  toggleSiteActive,
  updateSite,
} from "@/actions/site.actions";
import { createUser, toggleUserActive, updateUser, changePassword } from "@/actions/user.actions";
import { cn } from "@/lib/utils";

type ActionButtonProps = {
  children: React.ReactNode;
  className?: string | undefined;
  disabled?: boolean | undefined;
  onClick?: (() => void) | undefined;
  type?: "button" | "submit" | undefined;
};

export const HudButton = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, className, disabled, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "inline-flex h-9 items-center justify-center gap-2 border border-[#333] bg-transparent px-3 text-xs uppercase tracking-widest text-[#888] transition-colors duration-150 hover:border-white hover:text-white disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
HudButton.displayName = "HudButton";

export function HudInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-10 w-full border border-[#222] bg-[#0a0a0a] px-3 text-sm text-white transition-colors duration-150 placeholder:text-[#444] focus:border-[#444] focus:outline-none",
        props.className,
      )}
    />
  );
}

export function HudSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-10 w-full border border-[#222] bg-[#0a0a0a] px-3 text-sm uppercase tracking-widest text-white transition-colors duration-150 focus:border-[#444] focus:outline-none",
        props.className,
      )}
    />
  );
}

export function HudTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-28 w-full border border-[#222] bg-[#0a0a0a] p-3 text-sm text-white transition-colors duration-150 placeholder:text-[#444] focus:border-[#444] focus:outline-none",
        props.className,
      )}
    />
  );
}

export function ApproveReportButton({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <HudButton
      disabled={pending}
      className="border-white text-white"
      onClick={() => {
        startTransition(async () => {
          const result = await approveReport(reportId);
          if (result.success) {
            toast.success("Report approved");
            router.refresh();
          } else {
            toast.error(result.error);
          }
        });
      }}
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
      Approve
    </HudButton>
  );
}

export function ConfirmApproveButton({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <ConfirmDialog
      trigger={<HudButton className="border-white text-white">Approve</HudButton>}
      title="Approve report"
      description="This will mark the submitted report as approved."
      loading={loading}
      onConfirm={async () => {
        setLoading(true);
        const result = await approveReport(reportId);
        setLoading(false);
        if (result.success) {
          toast.success("Report approved");
          router.refresh();
        } else {
          toast.error(result.error);
        }
      }}
    />
  );
}

export function RejectReportDialog({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton className="border-[#444] text-[#666]">Reject</HudButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-[#222] bg-[#111] p-5">
          <Dialog.Title className="text-sm font-bold uppercase tracking-widest text-white">
            Reject Report
          </Dialog.Title>
          <HudTextarea
            value={note}
            placeholder="Write rejection note"
            className="mt-4"
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="mt-4 flex justify-end gap-2">
            <HudButton onClick={() => setOpen(false)}>Cancel</HudButton>
            <HudButton
              disabled={pending}
              className="border-[#555] text-[#888]"
              onClick={() => {
                startTransition(async () => {
                  const result = await rejectReport(reportId, note);
                  if (result.success) {
                    toast.success("Report rejected");
                    setOpen(false);
                    router.refresh();
                  } else {
                    toast.error(result.error);
                  }
                });
              }}
            >
              Reject
            </HudButton>
          </div>
          <Dialog.Close className="absolute right-3 top-3 text-[#666] hover:text-white">
            <X className="h-4 w-4" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type SiteForm = {
  id?: string | undefined;
  name?: string | undefined;
  location?: string | null | undefined;
};

export function SiteDialog({
  site,
  supervisors = [],
  assignedIds = [],
}: {
  site?: SiteForm | undefined;
  supervisors?: SupervisorOption[] | undefined;
  assignedIds?: string[] | undefined;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(assignedIds);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton>
          {site ? <Pencil className="h-3.5 w-3.5" /> : null}
          {site ? "Edit" : "Add Site"}
        </HudButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-[#222] bg-[#111] p-5">
          <Dialog.Title className="text-sm font-bold uppercase tracking-widest text-white">
            {site ? "Edit Site" : "Add Site"}
          </Dialog.Title>
          <form
            className="mt-5 space-y-4"
            action={(formData) => {
              selected.forEach((id) => formData.append("supervisorIds", id));
              startTransition(async () => {
                const result = site?.id
                  ? await updateSite(site.id, formData)
                  : await createSite(formData);
                if (result.success) {
                  toast.success(site ? "Site updated" : "Site created");
                  setOpen(false);
                  router.refresh();
                } else {
                  toast.error(result.error);
                }
              });
            }}
          >
            <HudInput name="name" defaultValue={site?.name ?? ""} placeholder="Name" required />
            <HudInput name="location" defaultValue={site?.location ?? ""} placeholder="Location" />
            
            {supervisors.length > 0 && (
              <div className="mt-4">
                <span className="mb-2 block text-xs uppercase tracking-widest text-[#666]">
                  Assign Supervisors
                </span>
                <div className="max-h-48 space-y-2 overflow-y-auto border border-[#222] bg-[#0a0a0a] p-3">
                  {supervisors.map((supervisor) => (
                    <label
                      key={supervisor.id}
                      className="flex cursor-pointer items-center gap-3 text-sm text-[#ccc]"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(supervisor.id)}
                        onChange={(event) => {
                          setSelected((current) =>
                            event.target.checked
                              ? [...current, supervisor.id]
                              : current.filter((id) => id !== supervisor.id),
                          );
                        }}
                      />
                      <span>{supervisor.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <HudButton onClick={() => setOpen(false)}>Cancel</HudButton>
              <HudButton type="submit" disabled={pending} className="border-white text-white">
                Save
              </HudButton>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ToggleSiteButton({ siteId, active }: { siteId: string; active: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <HudButton
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await toggleSiteActive(siteId);
          if (result.success) {
            toast.success(active ? "Site deactivated" : "Site activated");
            router.refresh();
          } else {
            toast.error(result.error);
          }
        });
      }}
    >
      <Power className="h-3.5 w-3.5" />
      {active ? "Deactivate" : "Activate"}
    </HudButton>
  );
}

type SupervisorOption = {
  id: string;
  name: string;
  email: string;
};

export function ManageSupervisorsDialog({
  siteId,
  supervisors,
  assignedIds,
}: {
  siteId: string;
  supervisors: SupervisorOption[];
  assignedIds: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(assignedIds);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton>Manage Supervisors</HudButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 border border-[#222] bg-[#111] p-5">
          <Dialog.Title className="text-sm font-bold uppercase tracking-widest text-white">
            Manage Supervisors
          </Dialog.Title>
          <div className="mt-5 max-h-80 space-y-2 overflow-y-auto">
            {supervisors.map((supervisor) => (
              <label
                key={supervisor.id}
                className="flex items-center gap-3 border border-[#222] bg-[#0a0a0a] p-3 text-sm text-[#ccc]"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(supervisor.id)}
                  onChange={(event) => {
                    setSelected((current) =>
                      event.target.checked
                        ? [...current, supervisor.id]
                        : current.filter((id) => id !== supervisor.id),
                    );
                  }}
                />
                <span>{supervisor.name}</span>
                <span className="ml-auto text-xs text-[#666]">{supervisor.email}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <HudButton onClick={() => setOpen(false)}>Cancel</HudButton>
            <HudButton
              disabled={pending}
              className="border-white text-white"
              onClick={() => {
                startTransition(async () => {
                  const result = await assignSupervisors(siteId, selected);
                  if (result.success) {
                    toast.success("Supervisors updated");
                    setOpen(false);
                    router.refresh();
                  } else {
                    toast.error(result.error);
                  }
                });
              }}
            >
              Save
            </HudButton>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SupervisorDialog({
  user,
  orgId,
}: {
  user?: { id: string; name: string; email: string } | undefined;
  orgId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton>
          {user ? <Pencil className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
          {user ? "Edit" : "Add Supervisor"}
        </HudButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-[#222] bg-[#111] p-5">
          <Dialog.Title className="text-sm font-bold uppercase tracking-widest text-white">
            {user ? "Edit Supervisor" : "Add Supervisor"}
          </Dialog.Title>
          <form
            className="mt-5 space-y-4"
            action={(formData) => {
              formData.set("role", Role.SUPERVISOR);
              formData.set("orgId", orgId);
              startTransition(async () => {
                const result = user?.id
                  ? await updateUser(user.id, formData)
                  : await createUser(formData);
                if (result.success) {
                  toast.success(user ? "Supervisor updated" : "Supervisor created");
                  setOpen(false);
                  router.refresh();
                } else {
                  toast.error(result.error);
                }
              });
            }}
          >
            <HudInput name="name" defaultValue={user?.name ?? ""} placeholder="Name" required />
            <HudInput name="email" defaultValue={user?.email ?? ""} placeholder="Email" type="email" required />
            {!user ? <HudInput name="password" placeholder="Password" type="password" required /> : null}
            <div className="flex justify-end gap-2">
              <HudButton onClick={() => setOpen(false)}>Cancel</HudButton>
              <HudButton type="submit" disabled={pending} className="border-white text-white">
                Save
              </HudButton>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ToggleUserButton({ userId, active }: { userId: string; active: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <HudButton
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await toggleUserActive(userId);
          if (result.success) {
            toast.success(active ? "User deactivated" : "User activated");
            router.refresh();
          } else {
            toast.error(result.error);
          }
        });
      }}
    >
      <Power className="h-3.5 w-3.5" />
      {active ? "Deactivate" : "Activate"}
    </HudButton>
  );
}

export function ProfileForm({
  user,
}: {
  user: { id: string; name: string; email: string; role: Role; orgId: string };
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      action={(formData) => {
        formData.set("email", user.email);
        formData.set("role", user.role);
        formData.set("orgId", user.orgId);
        startTransition(async () => {
          const result = await updateUser(user.id, formData);
          if (result.success) {
            toast.success("Profile saved");
            router.refresh();
          } else {
            toast.error(result.error);
          }
        });
      }}
    >
      <HudInput name="name" defaultValue={user.name} placeholder="Name" required />
      <HudInput value={user.email} readOnly />
      <HudButton type="submit" disabled={pending} className="border-white text-white">
        Save
      </HudButton>
    </form>
  );
}

export function PasswordForm({ userId }: { userId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      action={(formData) => {
        const currentPassword = String(formData.get("currentPassword") ?? "");
        const newPassword = String(formData.get("newPassword") ?? "");
        const confirmPassword = String(formData.get("confirmPassword") ?? "");
        if (newPassword !== confirmPassword) {
          toast.error("Passwords do not match");
          return;
        }
        startTransition(async () => {
          const result = await changePassword(userId, currentPassword, newPassword);
          if (result.success) {
            toast.success("Password changed");
          } else {
            toast.error(result.error);
          }
        });
      }}
    >
      <HudInput name="currentPassword" type="password" placeholder="Current password" required />
      <HudInput name="newPassword" type="password" placeholder="New password" required />
      <HudInput name="confirmPassword" type="password" placeholder="Confirm password" required />
      <HudButton type="submit" disabled={pending} className="border-white text-white">
        Change Password
      </HudButton>
    </form>
  );
}

export function ViewReportLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="inline-flex h-8 items-center gap-2 border border-[#333] px-2 text-xs uppercase tracking-widest text-[#888] transition-colors duration-150 hover:border-white hover:text-white"
    >
      <Eye className="h-3.5 w-3.5" />
      View
    </a>
  );
}

