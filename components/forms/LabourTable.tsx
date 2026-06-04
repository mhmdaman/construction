"use client";

import { X } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

import {
  emptyLabourEntry,
  type LabourEntryForm,
  type ReportFormValues,
  WORK_TYPES,
} from "@/components/forms/report-form-types";

const inputClass =
  "w-full min-w-24 border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white outline-none focus:border-[#444]";

function numberValue(value: number | undefined) {
  return Number.isFinite(value) ? value ?? 0 : 0;
}

export function LabourTable() {
  const { control, register, setValue } = useFormContext<ReportFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "labourEntries",
  });
  const rows = useWatch({ control, name: "labourEntries" });

  const totals = rows.reduce(
    (total, row) => ({
      skilledLabour: total.skilledLabour + numberValue(row?.skilledLabour),
      unskilledMale: total.unskilledMale + numberValue(row?.unskilledMale),
      unskilledFemale: total.unskilledFemale + numberValue(row?.unskilledFemale),
    }),
    { skilledLabour: 0, unskilledMale: 0, unskilledFemale: 0 },
  );

  function addRow() {
    append(emptyLabourEntry(fields.length + 1));
  }

  function deleteRow(index: number) {
    remove(index);
    const remaining = fields.length - 1;
    Array.from({ length: remaining }).forEach((_, rowIndex) => {
      setValue(`labourEntries.${rowIndex}.slNo`, rowIndex + 1, { shouldDirty: true });
    });
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#222] pb-1">
        <h2 className="text-xs uppercase tracking-widest text-[#444]">LABOUR ATTENDANCE</h2>
        <button
          type="button"
          className="border border-[#222] px-2 py-1 text-xs uppercase tracking-widest text-[#666] hover:border-[#444] hover:text-white"
          onClick={addRow}
        >
          ADD ROW +
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border border-[#222]">
          <thead>
            <tr className="bg-[#0a0a0a] text-xs uppercase tracking-widest text-[#666]">
              {[
                { label: "SL.NO", className: "w-12" },
                { label: "WORK TYPE", className: "w-48" },
                { label: "SKILLED", className: "w-28" },
                { label: "UNSKILLED (M)", className: "w-28" },
                { label: "UNSKILLED (F)", className: "w-28" },
                { label: "WORK DONE", className: "min-w-[250px]" },
                { label: "REMARKS", className: "min-w-[250px]" },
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
                <td className="border border-[#222] p-1">
                  <input
                    {...register(`labourEntries.${index}.slNo`, { valueAsNumber: true })}
                    readOnly
                    className={`${inputClass} !min-w-10 !w-10 !px-1 text-center text-[#444]`}
                  />
                </td>
                <td className="border border-[#222] p-1">
                  <select {...register(`labourEntries.${index}.customerName`)} className={inputClass}>
                    {WORK_TYPES.map((workType) => (
                      <option key={workType} value={workType}>
                        {workType}
                      </option>
                    ))}
                  </select>
                </td>
                {(["skilledLabour", "unskilledMale", "unskilledFemale"] as const).map((name) => (
                  <td key={name} className="border border-[#222] p-1">
                    <input
                      {...register(`labourEntries.${index}.${name}`, { valueAsNumber: true })}
                      type="number"
                      min="0"
                      className={`${inputClass} min-w-20`}
                    />
                  </td>
                ))}
                <td className="border border-[#222] p-1">
                  <input {...register(`labourEntries.${index}.workDone`)} className={`${inputClass} !min-w-[250px]`} />
                </td>
                <td className="border border-[#222] p-1">
                  <input {...register(`labourEntries.${index}.remarks`)} className={`${inputClass} !min-w-[250px]`} />
                </td>
                <td className="border border-[#222] p-1 text-center">
                  {fields.length > 1 ? (
                    <button
                      type="button"
                      className="inline-flex h-8 w-8 items-center justify-center text-[#444] hover:text-white"
                      onClick={() => deleteRow(index)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
            <tr className="bg-[#0a0a0a] text-sm text-[#666]">
              <td className="border border-[#222] p-2" colSpan={2}>TOTAL</td>
              <td className="border border-[#222] p-2">{totals.skilledLabour}</td>
              <td className="border border-[#222] p-2">{totals.unskilledMale}</td>
              <td className="border border-[#222] p-2">{totals.unskilledFemale}</td>
              <td className="border border-[#222] p-2" colSpan={3}>-</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
