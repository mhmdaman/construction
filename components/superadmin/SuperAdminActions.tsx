"use client";

import { useState, useTransition, forwardRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Loader2, Pencil, Power, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Role } from "@prisma/client";
import { toast } from "sonner";

import { createOrg, toggleOrgActive, updateOrg } from "@/actions/org.actions";
import { createSite, toggleSiteActive, updateSite } from "@/actions/site.actions";
import { changePassword, createUser, toggleUserActive, updateUser } from "@/actions/user.actions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";

type OrgOption = {
  id: string;
  name: string;
};

type OrgForm = {
  id?: string | undefined;
  name?: string | undefined;
  address?: string | null | undefined;
  logoUrl?: string | null | undefined;
};

type UserForm = {
  id?: string | undefined;
  name?: string | undefined;
  email?: string | undefined;
  role?: Role | undefined;
  orgId?: string | null | undefined;
};

type SiteForm = {
  id?: string | undefined;
  name?: string | undefined;
  location?: string | null | undefined;
};

const buttonClass =
  "inline-flex h-9 items-center justify-center gap-2 border border-[#222] bg-transparent px-3 text-xs uppercase tracking-widest text-[#666] transition-colors hover:border-[#444] hover:text-white disabled:cursor-not-allowed disabled:opacity-60";
const inputClass =
  "h-10 w-full border border-[#222] bg-[#0a0a0a] px-3 text-sm text-white outline-none placeholder:text-[#444] focus:border-[#444]";
const labelClass = "space-y-1";
const labelTextClass = "block text-xs uppercase tracking-widest text-[#666]";

export const HudButton = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, className, disabled, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(buttonClass, className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);
HudButton.displayName = "HudButton";

function DialogFrame({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
      <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 border border-[#222] bg-[#111] p-5">
        <Dialog.Title className="text-sm font-bold uppercase tracking-widest text-white">
          {title}
        </Dialog.Title>
        {children}
        <Dialog.Close className="absolute right-3 top-3 text-[#666] hover:text-white">
          <X className="h-4 w-4" />
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export function OrganisationDialog({ organisation }: { organisation?: OrgForm | undefined }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton>{organisation ? <Pencil className="h-3.5 w-3.5" /> : null}{organisation ? "Edit" : "New Organisation +"}</HudButton>
      </Dialog.Trigger>
      <DialogFrame open={open} onOpenChange={setOpen} title={organisation ? "Edit Organisation" : "New Organisation"}>
        <form
          className="mt-5 space-y-4"
          action={(formData) => {
            startTransition(async () => {
              const result = organisation?.id
                ? await updateOrg(organisation.id, formData)
                : await createOrg(formData);
              if (result.success) {
                toast.success(organisation ? "Organisation updated" : "Organisation created");
                setOpen(false);
                router.refresh();
              } else {
                toast.error(result.error);
              }
            });
          }}
        >
          <label className={labelClass}>
            <span className={labelTextClass}>Organisation Name</span>
            <input name="name" defaultValue={organisation?.name ?? ""} className={inputClass} required />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Address</span>
            <input name="address" defaultValue={organisation?.address ?? ""} className={inputClass} />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Logo URL</span>
            <input name="logoUrl" defaultValue={organisation?.logoUrl ?? ""} className={inputClass} />
          </label>
          <div className="flex justify-end gap-2">
            <HudButton onClick={() => setOpen(false)}>Cancel</HudButton>
            <HudButton type="submit" disabled={pending} className="border-white text-white">
              {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Save
            </HudButton>
          </div>
        </form>
      </DialogFrame>
    </Dialog.Root>
  );
}

export function ToggleOrgButton({ orgId, active }: { orgId: string; active: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const run = () => {
    startTransition(async () => {
      const result = await toggleOrgActive(orgId);
      if (result.success) {
        toast.success(active ? "Organisation deactivated" : "Organisation activated");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  if (active) {
    return (
      <ConfirmDialog
        trigger={<HudButton><Power className="h-3.5 w-3.5" />Deactivate</HudButton>}
        title="Deactivate organisation?"
        description="Users in this organisation may lose access to normal workflows."
        confirmLabel="Deactivate"
        loading={pending}
        onConfirm={run}
      />
    );
  }

  return <HudButton disabled={pending} onClick={run}><Power className="h-3.5 w-3.5" />Activate</HudButton>;
}

export function UserDialog({
  user,
  organisations,
  fixedRole,
  fixedOrgId,
  triggerLabel,
}: {
  user?: UserForm | undefined;
  organisations: OrgOption[];
  fixedRole?: Role | undefined;
  fixedOrgId?: string | undefined;
  triggerLabel?: string | undefined;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [role, setRole] = useState<Role>(fixedRole ?? user?.role ?? Role.SUPERVISOR);
  const shouldShowOrg = role === Role.ADMIN || role === Role.SUPERVISOR;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton>{user ? <Pencil className="h-3.5 w-3.5" /> : null}{triggerLabel ?? (user ? "Edit" : "New User +")}</HudButton>
      </Dialog.Trigger>
      <DialogFrame open={open} onOpenChange={setOpen} title={user ? "Edit User" : "New User"}>
        <form
          className="mt-5 space-y-4"
          action={(formData) => {
            formData.set("role", fixedRole ?? role);
            if (fixedOrgId) formData.set("orgId", fixedOrgId);
            if (user?.id && !String(formData.get("password") ?? "").trim()) {
              formData.delete("password");
            }
            startTransition(async () => {
              const result = user?.id ? await updateUser(user.id, formData) : await createUser(formData);
              if (result.success) {
                toast.success(user ? "User updated" : "User created");
                setOpen(false);
                router.refresh();
              } else {
                toast.error(result.error);
              }
            });
          }}
        >
          <label className={labelClass}>
            <span className={labelTextClass}>Name</span>
            <input name="name" defaultValue={user?.name ?? ""} className={inputClass} required />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Email</span>
            <input name="email" type="email" defaultValue={user?.email ?? ""} className={inputClass} required />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>{user ? "Password" : "Password"}</span>
            <input name="password" type="password" className={inputClass} required={!user} />
          </label>
          {!fixedRole ? (
            <label className={labelClass}>
              <span className={labelTextClass}>Role</span>
              <select value={role} onChange={(event) => setRole(event.target.value as Role)} className={inputClass}>
                {Object.values(Role).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          ) : null}
          {shouldShowOrg && !fixedOrgId ? (
            <label className={labelClass}>
              <span className={labelTextClass}>Organisation</span>
              <select name="orgId" defaultValue={user?.orgId ?? organisations[0]?.id ?? ""} className={inputClass}>
                {organisations.map((org) => (
                  <option key={org.id} value={org.id}>{org.name}</option>
                ))}
              </select>
            </label>
          ) : null}
          <div className="flex justify-end gap-2">
            <HudButton onClick={() => setOpen(false)}>Cancel</HudButton>
            <HudButton type="submit" disabled={pending} className="border-white text-white">
              {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Save
            </HudButton>
          </div>
        </form>
      </DialogFrame>
    </Dialog.Root>
  );
}

export function ToggleUserButton({ userId, active }: { userId: string; active: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ConfirmDialog
      trigger={<HudButton><Power className="h-3.5 w-3.5" />{active ? "Deactivate" : "Activate"}</HudButton>}
      title={`${active ? "Deactivate" : "Activate"} user?`}
      description="This changes whether the user can access the system."
      confirmLabel={active ? "Deactivate" : "Activate"}
      loading={pending}
      onConfirm={() => {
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
    />
  );
}

export function SuperAdminSiteDialog({
  site,
  orgId,
  triggerLabel,
  supervisors = [],
  assignedIds = [],
}: {
  site?: SiteForm | undefined;
  orgId: string;
  triggerLabel?: string | undefined;
  supervisors?: { id: string; name: string }[] | undefined;
  assignedIds?: string[] | undefined;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(assignedIds);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <HudButton>{site ? <Pencil className="h-3.5 w-3.5" /> : null}{triggerLabel ?? (site ? "Edit" : "Add Site +")}</HudButton>
      </Dialog.Trigger>
      <DialogFrame open={open} onOpenChange={setOpen} title={site ? "Edit Site" : "Add Site"}>
        <form
          className="mt-5 space-y-4"
          action={(formData) => {
            formData.set("orgId", orgId);
            selected.forEach((id) => formData.append("supervisorIds", id));
            startTransition(async () => {
              const result = site?.id ? await updateSite(site.id, formData) : await createSite(formData);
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
          <label className={labelClass}>
            <span className={labelTextClass}>Name</span>
            <input name="name" defaultValue={site?.name ?? ""} className={inputClass} required />
          </label>
          <label className={labelClass}>
            <span className={labelTextClass}>Location</span>
            <input name="location" defaultValue={site?.location ?? ""} className={inputClass} />
          </label>

          {supervisors.length > 0 && (
            <div className="mt-4">
              <span className={labelTextClass}>Assign Supervisors</span>
              <div className="mt-2 max-h-48 space-y-2 overflow-y-auto border border-[#222] bg-[#0a0a0a] p-3">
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
              {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Save
            </HudButton>
          </div>
        </form>
      </DialogFrame>
    </Dialog.Root>
  );
}

export function ToggleSiteButton({ siteId, active }: { siteId: string; active: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <ConfirmDialog
      trigger={<HudButton><Power className="h-3.5 w-3.5" />{active ? "Deactivate" : "Activate"}</HudButton>}
      title={`${active ? "Deactivate" : "Activate"} site?`}
      description="This changes whether reports can be submitted for this site."
      confirmLabel={active ? "Deactivate" : "Activate"}
      loading={pending}
      onConfirm={() => {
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
    />
  );
}

export function SuperAdminPasswordForm({ userId }: { userId: string }) {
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
      <label className={labelClass}>
        <span className={labelTextClass}>Current password</span>
        <input name="currentPassword" type="password" className={inputClass} required />
      </label>
      <label className={labelClass}>
        <span className={labelTextClass}>New password</span>
        <input name="newPassword" type="password" className={inputClass} required />
      </label>
      <label className={labelClass}>
        <span className={labelTextClass}>Confirm new password</span>
        <input name="confirmPassword" type="password" className={inputClass} required />
      </label>
      <HudButton type="submit" disabled={pending} className="border-white text-white">
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        Change Password
      </HudButton>
    </form>
  );
}
