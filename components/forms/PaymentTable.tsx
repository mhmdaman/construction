"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { LabourType } from "@prisma/client";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import {
  emptyLabourPayment,
  type ReportFormValues,
  WORK_TYPES,
} from "@/components/forms/report-form-types";

const inputClass =
  "w-full min-w-24 border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white outline-none focus:border-[#444]";

function numberValue(value: number | undefined) {
  return Number.isFinite(value) ? value ?? 0 : 0;
}

export function PaymentTable() {
  const { control, register, setValue, getValues } = useFormContext<ReportFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "labourPayments",
  });
  const rows = useWatch({ control, name: "labourPayments" });

  const labourEntries = useWatch({ control, name: "labourEntries" });

  useEffect(() => {
    // 1. Calculate totals from labour attendance
    const workTypeTotals = new Map<string, number>();
    
    labourEntries.forEach((entry) => {
      const type = entry?.customerName;
      if (type) {
        const total = numberValue(entry?.skilledLabour) + numberValue(entry?.unskilledMale) + numberValue(entry?.unskilledFemale);
        workTypeTotals.set(type, (workTypeTotals.get(type) || 0) + total);
      }
    });

    const currentPayments = getValues("labourPayments") || [];

    // 2. Sync NOS for existing payment rows
    currentPayments.forEach((payment, index) => {
      const type = payment?.itemOfWork;
      if (type) {
        const expectedNos = workTypeTotals.get(type) || 0;
        if (numberValue(payment?.nos) !== expectedNos) {
          setValue(`labourPayments.${index}.nos`, expectedNos, { shouldDirty: true });
        }
        workTypeTotals.delete(type);
      }
    });

    // 3. Add new payment rows for remaining work types with > 0 workers
    const newRows: typeof currentPayments = [];
    workTypeTotals.forEach((totalNos, workType) => {
      if (totalNos > 0) {
        newRows.push({
          labourType: LabourType.OTHER,
          itemOfWork: workType,
          nos: totalNos,
          rate: 0,
          payment: 0,
          remarks: "",
        });
      }
    });

    if (newRows.length > 0) {
      append(newRows);
    }
  }, [labourEntries, getValues, setValue, append]);

  useEffect(() => {
    rows.forEach((row, index) => {
      const payment = numberValue(row?.nos) * numberValue(row?.rate);
      if (numberValue(row?.payment) !== payment) {
        setValue(`labourPayments.${index}.payment`, payment, { shouldDirty: true });
      }
    });
  }, [rows, setValue]);

  const total = rows.reduce((sum, row) => sum + numberValue(row?.payment), 0);

  function addRow() {
    append(emptyLabourPayment());
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#222] pb-1">
        <h2 className="text-xs uppercase tracking-widest text-[#444]">
          PAYMENT DETAILS OF DAILY LABOUR
        </h2>
        <button
          type="button"
          className="border border-[#222] px-2 py-1 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white"
          onClick={addRow}
        >
          ADD ROW +
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border border-[#222]">
          <thead>
            <tr className="bg-[#0a0a0a] text-xs uppercase tracking-widest text-[#666]">
              {[
                { label: "SL.NO", className: "w-12" },
                { label: "ITEM OF WORK", className: "w-48" },
                { label: "NOS", className: "w-28" },
                { label: "RATE", className: "w-28" },
                { label: "PAYMENT", className: "w-28" },
                { label: "REMARKS (ADV/SETTLEMENT)", className: "min-w-[250px]" },
                { label: "", className: "w-10" },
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
                <td className="border border-[#222] p-2 text-sm text-[#444]">{index + 1}</td>
                <td className="border border-[#222] p-1">
                  <select {...register(`labourPayments.${index}.itemOfWork`)} className={inputClass}>
                    {WORK_TYPES.map((workType) => (
                      <option key={workType} value={workType}>
                        {workType}
                      </option>
                    ))}
                  </select>
                  <input
                    type="hidden"
                    value={LabourType.OTHER}
                    {...register(`labourPayments.${index}.labourType`)}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <input
                    {...register(`labourPayments.${index}.nos`, { valueAsNumber: true })}
                    type="number"
                    min="0"
                    className={`${inputClass} min-w-20`}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <input
                    {...register(`labourPayments.${index}.rate`, { valueAsNumber: true })}
                    type="number"
                    min="0"
                    step="0.01"
                    className={`${inputClass} min-w-20`}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <input
                    {...register(`labourPayments.${index}.payment`, { valueAsNumber: true })}
                    readOnly
                    className={`${inputClass} min-w-20 text-[#888]`}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`labourPayments.${index}.remarks`)} className={`${inputClass} !min-w-[250px]`} />
                </td>
                <td className="border border-[#222] p-1 text-center">
                  {fields.length > 1 ? (
                    <button
                      type="button"
                      className="inline-flex h-8 w-8 items-center justify-center text-[#444] hover:text-white"
                      onClick={() => remove(index)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            <tr className="bg-[#0a0a0a] text-sm font-bold text-[#888]">
              <td className="border border-[#222] p-2" colSpan={4}>TOTAL</td>
              <td className="border border-[#222] p-2">{total}</td>
              <td className="border border-[#222] p-2" colSpan={2}>-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
