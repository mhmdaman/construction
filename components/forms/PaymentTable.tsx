"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { ReportFormValues } from "@/components/forms/report-form-types";

const inputClass =
  "w-full min-w-24 border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white outline-none focus:border-[#444]";

function numberValue(value: number | undefined) {
  return Number.isFinite(value) ? value ?? 0 : 0;
}

export function PaymentTable() {
  const { control, register, setValue } = useFormContext<ReportFormValues>();
  const rows = useWatch({ control, name: "labourPayments" });

  useEffect(() => {
    rows.forEach((row, index) => {
      const payment = numberValue(row?.nos) * numberValue(row?.rate);
      if (numberValue(row?.payment) !== payment) {
        setValue(`labourPayments.${index}.payment`, payment, { shouldDirty: true });
      }
    });
  }, [rows, setValue]);

  const total = rows.reduce((sum, row) => sum + numberValue(row?.payment), 0);

  return (
    <section>
      <div className="mb-3 border-b border-[#222] pb-1">
        <h2 className="text-xs uppercase tracking-widest text-[#444]">
          PAYMENT DETAILS OF DAILY LABOUR
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border border-[#222]">
          <thead>
            <tr className="bg-[#0a0a0a] text-xs uppercase tracking-widest text-[#666]">
              {["SL.NO", "LABOURS", "ITEM OF WORK", "NOS", "RATE", "PAYMENT", "REMARKS (ADV/SETTLEMENT)"].map((header) => (
                <th key={header} className="border border-[#222] p-2 text-left font-normal">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.labourType}>
                <td className="border border-[#222] p-2 text-sm text-[#444]">{index + 1}</td>
                <td className="border border-[#222] p-2 text-sm uppercase tracking-widest text-[#666]">
                  {row.labourType}
                  <input type="hidden" {...register(`labourPayments.${index}.labourType`)} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`labourPayments.${index}.itemOfWork`)} className={inputClass} />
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
                    className={`${inputClass} min-w-24`}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <input
                    {...register(`labourPayments.${index}.payment`, { valueAsNumber: true })}
                    readOnly
                    className={`${inputClass} min-w-24 text-[#888]`}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`labourPayments.${index}.remarks`)} className={inputClass} />
                </td>
              </tr>
            ))}
            <tr className="bg-[#0a0a0a] text-sm font-bold text-[#888]">
              <td className="border border-[#222] p-2" colSpan={5}>TOTAL</td>
              <td className="border border-[#222] p-2">{total}</td>
              <td className="border border-[#222] p-2">-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
