"use client";

import type { ReactNode } from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

type ConfirmDialogVariant = "default" | "danger";

type ConfirmDialogProps = {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string | undefined;
  cancelLabel?: string | undefined;
  variant?: ConfirmDialogVariant | undefined;
  loading?: boolean | undefined;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  onConfirm: () => void | Promise<void>;
};

export function ConfirmDialog({
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  loading = false,
  open,
  onOpenChange,
  onConfirm,
}: ConfirmDialogProps) {
  const rootProps = {
    ...(open === undefined ? {} : { open }),
    ...(onOpenChange === undefined ? {} : { onOpenChange }),
  } satisfies AlertDialog.AlertDialogProps;

  return (
    <AlertDialog.Root {...rootProps}>
      <AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/70" />
        <AlertDialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 border border-[#222] bg-[#111] p-6">
          <AlertDialog.Title className="text-base font-bold tracking-tight text-white">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm text-[#666]">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Cancel className="border border-[#222] bg-transparent px-4 py-2 text-sm text-[#666] transition-colors duration-150 hover:border-[#444] hover:text-white">
              {cancelLabel}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              className={cn(
                "inline-flex min-w-24 items-center justify-center gap-2 border px-4 py-2 text-sm transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
                variant === "danger"
                  ? "border-[#555] bg-transparent text-[#888] hover:border-white hover:text-white"
                  : "border-white bg-white text-black hover:bg-[#ccc]",
              )}
              disabled={loading}
              onClick={(event) => {
                event.preventDefault();
                void onConfirm();
              }}
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
              ) : null}
              {confirmLabel}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
