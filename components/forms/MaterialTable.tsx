"use client";

import { X } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";

import {
  emptyMaterialConsumed,
  emptyMaterialReceived,
  type ReportFormValues,
} from "@/components/forms/report-form-types";

const inputClass =
  "w-full min-w-24 border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white outline-none focus:border-[#444]";

function MaterialReceivedTable() {
  const { control, register, setValue } = useFormContext<ReportFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "materialsReceived" });

  function deleteRow(index: number) {
    remove(index);
    Array.from({ length: fields.length - 1 }).forEach((_, rowIndex) => {
      setValue(`materialsReceived.${rowIndex}.slNo`, rowIndex + 1, { shouldDirty: true });
    });
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#222] pb-1">
        <h2 className="text-xs uppercase tracking-widest text-[#444]">MATERIAL RECEIVED</h2>
        <button
          type="button"
          className="border border-[#222] px-2 py-1 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white"
          onClick={() => append(emptyMaterialReceived(fields.length + 1))}
        >
          ADD ROW +
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border border-[#222]">
          <thead>
            <tr className="bg-[#0a0a0a] text-xs uppercase tracking-widest text-[#666]">
              {[
                { label: "SL.NO", className: "w-12" },
                { label: "ITEMS", className: "" },
                { label: "SUPPLIER", className: "" },
                { label: "QTY", className: "" },
                { label: "", className: "w-10" }
              ].map((header) => (
                <th key={header.label} className={`border border-[#222] p-2 text-left font-normal ${header.className}`}>
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => (
              <tr key={field.id}>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsReceived.${index}.slNo`, { valueAsNumber: true })} readOnly className={`${inputClass} !min-w-10 !w-10 !px-1 text-center text-[#444]`} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsReceived.${index}.item`)} className={inputClass} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsReceived.${index}.supplier`)} className={inputClass} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsReceived.${index}.qty`)} className={inputClass} />
                </td>
                <td className="border border-[#222] p-1 text-center">
                  {fields.length > 1 ? (
                    <button type="button" className="inline-flex h-8 w-8 items-center justify-center text-[#444] hover:text-white" onClick={() => deleteRow(index)}>
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MaterialConsumedTable() {
  const { control, register, setValue } = useFormContext<ReportFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "materialsConsumed" });

  function deleteRow(index: number) {
    remove(index);
    Array.from({ length: fields.length - 1 }).forEach((_, rowIndex) => {
      setValue(`materialsConsumed.${rowIndex}.slNo`, rowIndex + 1, { shouldDirty: true });
    });
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#222] pb-1">
        <h2 className="text-xs uppercase tracking-widest text-[#444]">MATERIAL CONSUMPTION</h2>
        <button
          type="button"
          className="border border-[#222] px-2 py-1 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white"
          onClick={() => append(emptyMaterialConsumed(fields.length + 1))}
        >
          ADD ROW +
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border border-[#222]">
          <thead>
            <tr className="bg-[#0a0a0a] text-xs uppercase tracking-widest text-[#666]">
              {[
                { label: "SL.NO", className: "w-12" },
                { label: "ITEM", className: "" },
                { label: "CONS.", className: "" },
                { label: "WORK", className: "" },
                { label: "", className: "w-10" }
              ].map((header) => (
                <th key={header.label} className={`border border-[#222] p-2 text-left font-normal ${header.className}`}>
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map((field, index) => (
              <tr key={field.id}>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsConsumed.${index}.slNo`, { valueAsNumber: true })} readOnly className={`${inputClass} !min-w-10 !w-10 !px-1 text-center text-[#444]`} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsConsumed.${index}.item`)} className={inputClass} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsConsumed.${index}.consumption`)} className={inputClass} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`materialsConsumed.${index}.work`)} className={inputClass} />
                </td>
                <td className="border border-[#222] p-1 text-center">
                  {fields.length > 1 ? (
                    <button type="button" className="inline-flex h-8 w-8 items-center justify-center text-[#444] hover:text-white" onClick={() => deleteRow(index)}>
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function MaterialTable() {
  return (
    <div className="flex flex-col gap-6">
      <MaterialReceivedTable />
      <MaterialConsumedTable />
    </div>
  );
}
