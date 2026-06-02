"use client";

import { useMemo, useState } from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
} from "@tanstack/react-table";
import { Check, ChevronLeft, ChevronRight, Search } from "lucide-react";

import { cn } from "@/lib/utils";

type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string | undefined;
  searchColumn?: string | undefined;
  loading?: boolean | undefined;
  enableSelection?: boolean | undefined;
  pageSize?: number | undefined;
  getRowId?: ((row: TData) => string) | undefined;
  onRowSelectionChange?: ((selection: RowSelectionState) => void) | undefined;
  emptyMessage?: string | undefined;
  className?: string | undefined;
};

function TableCheckbox({
  checked,
  onCheckedChange,
  disabled,
  label,
}: {
  checked: boolean | "indeterminate";
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean | undefined;
  label: string;
}) {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      disabled={disabled}
      className="flex h-4 w-4 items-center justify-center border border-[#333] bg-[#0a0a0a] text-white transition-colors duration-150 hover:border-[#444] disabled:cursor-not-allowed disabled:opacity-50"
      aria-label={label}
      onCheckedChange={(value) => onCheckedChange(value === true)}
    >
      <CheckboxPrimitive.Indicator>
        <Check className="h-3 w-3" strokeWidth={1.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = "Search",
  searchColumn,
  loading = false,
  enableSelection = false,
  pageSize = 10,
  getRowId,
  onRowSelectionChange,
  emptyMessage = "No results",
  className,
}: DataTableProps<TData, TValue>) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const tableColumns = useMemo<ColumnDef<TData, TValue | unknown>[]>(() => {
    if (!enableSelection) {
      return columns as unknown as ColumnDef<TData, unknown>[];
    }

    const selectionColumn: ColumnDef<TData, unknown> = {
      id: "select",
      header: ({ table }) => (
        <TableCheckbox
          label="Select all rows"
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
        />
      ),
      cell: ({ row }) => (
        <TableCheckbox
          label="Select row"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(value) => row.toggleSelected(value)}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    };

    return [
      selectionColumn,
      ...(columns as unknown as ColumnDef<TData, unknown>[]),
    ];
  }, [columns, enableSelection]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      ...(searchColumn ? {} : { globalFilter }),
      rowSelection,
    },
    initialState: {
      pagination: { pageSize },
    },
    enableRowSelection: enableSelection,
    ...(getRowId ? { getRowId } : {}),
    onRowSelectionChange: (updater) => {
      setRowSelection((previous) => {
        const next = typeof updater === "function" ? updater(previous) : updater;
        onRowSelectionChange?.(next);
        return next;
      });
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const visibleRows = table.getRowModel().rows;

  return (
    <div className={cn("border border-[#222] bg-[#111]", className)}>
      <div className="border-b border-[#222] p-3">
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#444]"
            strokeWidth={1.5}
          />
          <input
            value={globalFilter}
            placeholder={searchPlaceholder}
            className="h-10 w-full border border-[#222] bg-[#0a0a0a] pl-9 pr-3 text-sm text-white transition-colors duration-150 placeholder:text-[#444] focus:border-[#444] focus:outline-none"
            onChange={(event) => {
              const value = event.target.value;
              setGlobalFilter(value);
              if (searchColumn) {
                table.getColumn(searchColumn)?.setFilterValue(value);
              }
            }}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="border-b border-[#222] px-4 py-3 text-left text-xs font-normal uppercase tracking-widest text-[#666]"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIndex) => (
                <tr key={rowIndex} className="border-b border-[#1a1a1a]">
                  {tableColumns.map((column, columnIndex) => (
                    <td key={`${column.id ?? columnIndex}`} className="px-4 py-3">
                      <div
                        className={cn(
                          "h-4 animate-pulse bg-[#1a1a1a]",
                          columnIndex % 3 === 0
                            ? "w-24"
                            : columnIndex % 3 === 1
                              ? "w-36"
                              : "w-20",
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : visibleRows.length > 0 ? (
              visibleRows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-[#1a1a1a] text-sm text-[#ccc] transition-colors duration-150 hover:bg-[#1a1a1a]"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={tableColumns.length}
                  className="h-32 text-center text-sm uppercase tracking-widest text-[#444]"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#222] px-4 py-3 text-xs text-[#666]">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of{" "}
          {table.getPageCount() || 1}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center border border-[#222] bg-[#0a0a0a] transition-colors duration-150 hover:border-[#444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="sr-only">Previous page</span>
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center border border-[#222] bg-[#0a0a0a] transition-colors duration-150 hover:border-[#444] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="sr-only">Next page</span>
          </button>
        </div>
      </div>
    </div>
  );
}
