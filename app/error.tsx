"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0a0a0a] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20" />
      
      <div className="absolute font-bold text-[#1a1a1a] select-none text-[8rem] sm:text-[12rem] tracking-tighter">
        ERR
      </div>
      
      <div className="relative z-20 flex flex-col items-center text-center">
        <h1 className="mb-2 text-sm uppercase tracking-widest text-white font-bold">
          SYSTEM ERROR
        </h1>
        <p className="mb-6 text-xs text-[#444] max-w-md">
          {error.message || "An unexpected error occurred while processing your request."}
        </p>
        <div className="flex items-center gap-6">
          <button
            onClick={() => reset()}
            className="text-xs uppercase tracking-widest text-white border border-[#222] bg-[#111] px-4 py-2 hover:border-[#444] transition-colors duration-150"
          >
            RETRY
          </button>
          <Link 
            href="/dashboard"
            className="text-xs uppercase tracking-widest text-[#666] hover:text-white transition-colors duration-150"
          >
            RETURN HOME &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
