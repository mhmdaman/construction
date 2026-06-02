"use client";

export default function Error({ error }: { error: Error }) {
  return <div className="border border-[#222] bg-[#111] p-4 text-sm text-[#888]">{error.message}</div>;
}

