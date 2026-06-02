export default function Loading() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0a0a0a]">
      <div className="flex items-center gap-2">
        <span className="text-sm font-mono tracking-widest text-[#444]">LOADING</span>
        <span className="h-4 w-2 bg-[#444] animate-[pulse_1s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
