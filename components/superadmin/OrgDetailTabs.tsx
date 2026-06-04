"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { ColumnDef } from "@tanstack/react-table";
import { Role } from "@prisma/client";

import { DataTable } from "@/components/ui/DataTable";
import { RoleBadge } from "@/components/reports/StatusBadge";
import {
  SuperAdminSiteDialog,
  ToggleSiteButton,
  ToggleUserButton,
  UserDialog,
} from "@/components/superadmin/SuperAdminActions";

type OrgOption = {
  id: string;
  name: string;
};

export type OrgDetailUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  orgId: string;
  isActive: boolean;
  assignedSites: string[];
};

export type OrgDetailSite = {
  id: string;
  name: string;
  location: string | null;
  isActive: boolean;
  supervisors: string[];
};

type OrgDetailTabsProps = {
  orgId: string;
  organisations: OrgOption[];
  admins: OrgDetailUser[];
  supervisors: OrgDetailUser[];
  sites: OrgDetailSite[];
};

function statusText(active: boolean) {
  return (
    <span className="inline-flex border border-[#333] px-2 py-0.5 text-xs uppercase tracking-widest text-[#666]">
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

export function OrgDetailTabs({
  orgId,
  organisations,
  admins,
  supervisors,
  sites,
}: OrgDetailTabsProps) {
  const adminColumns: ColumnDef<OrgDetailUser>[] = [
    { accessorKey: "name", header: "NAME" },
    { accessorKey: "email", header: "EMAIL" },
    { header: "ROLE", cell: ({ row }) => <RoleBadge role={row.original.role} /> },
    { header: "STATUS", cell: ({ row }) => statusText(row.original.isActive) },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <UserDialog user={row.original} organisations={organisations} fixedOrgId={orgId} />
          <ToggleUserButton userId={row.original.id} active={row.original.isActive} />
        </div>
      ),
    },
  ];

  const supervisorColumns: ColumnDef<OrgDetailUser>[] = [
    { accessorKey: "name", header: "NAME" },
    { accessorKey: "email", header: "EMAIL" },
    {
      header: "ASSIGNED SITES",
      cell: ({ row }) => row.original.assignedSites.length ? row.original.assignedSites.join(", ") : "-",
    },
    { header: "STATUS", cell: ({ row }) => statusText(row.original.isActive) },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <UserDialog user={row.original} organisations={organisations} fixedOrgId={orgId} />
          <ToggleUserButton userId={row.original.id} active={row.original.isActive} />
        </div>
      ),
    },
  ];

  const siteColumns: ColumnDef<OrgDetailSite>[] = [
    { accessorKey: "name", header: "NAME" },
    { accessorKey: "location", header: "LOCATION", cell: ({ row }) => row.original.location ?? "-" },
    {
      header: "SUPERVISORS",
      cell: ({ row }) => row.original.supervisors.length ? row.original.supervisors.join(", ") : "-",
    },
    { header: "STATUS", cell: ({ row }) => statusText(row.original.isActive) },
    {
      id: "actions",
      header: "ACTIONS",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <SuperAdminSiteDialog 
            site={row.original} 
            orgId={orgId} 
            supervisors={supervisors}
            assignedIds={row.original.supervisors}
          />
          <ToggleSiteButton siteId={row.original.id} active={row.original.isActive} />
        </div>
      ),
    },
  ];

  const triggerClass =
    "border-b border-[#222] px-4 py-3 text-xs uppercase tracking-widest text-[#444] data-[state=active]:border-b-2 data-[state=active]:border-white data-[state=active]:text-white";

  return (
    <Tabs.Root defaultValue="admins" className="space-y-4">
      <Tabs.List className="flex border-b border-[#222]">
        <Tabs.Trigger value="admins" className={triggerClass}>ADMINS</Tabs.Trigger>
        <Tabs.Trigger value="supervisors" className={triggerClass}>SUPERVISORS</Tabs.Trigger>
        <Tabs.Trigger value="sites" className={triggerClass}>SITES</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="admins" className="space-y-3">
        <div className="flex justify-end">
          <UserDialog
            organisations={organisations}
            fixedRole={Role.ADMIN}
            fixedOrgId={orgId}
            triggerLabel="ADD ADMIN +"
          />
        </div>
        <DataTable data={admins} columns={adminColumns} searchPlaceholder="Search admins" />
      </Tabs.Content>
      <Tabs.Content value="supervisors" className="space-y-3">
        <div className="flex justify-end">
          <UserDialog
            organisations={organisations}
            fixedRole={Role.SUPERVISOR}
            fixedOrgId={orgId}
            triggerLabel="ADD SUPERVISOR +"
          />
        </div>
        <DataTable data={supervisors} columns={supervisorColumns} searchPlaceholder="Search supervisors" />
      </Tabs.Content>
      <Tabs.Content value="sites" className="space-y-3">
        <div className="flex justify-end">
          <SuperAdminSiteDialog orgId={orgId} triggerLabel="ADD SITE +" supervisors={supervisors} />
        </div>
        <DataTable data={sites} columns={siteColumns} searchPlaceholder="Search sites" />
      </Tabs.Content>
    </Tabs.Root>
  );
}
