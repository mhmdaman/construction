"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgAddress, setOrgAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const scannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let pos = -5;
    let animationFrameId: number;

    const animateScanner = () => {
      pos += 0.5;
      if (pos > 105) pos = -5;
      if (scannerRef.current) {
        scannerRef.current.style.top = `${pos}%`;
      }
      animationFrameId = requestAnimationFrame(animateScanner);
    };

    animateScanner();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, orgName, orgAddress }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "An error occurred during signup");
        setLoading(false);
      } else {
        router.push("/login");
      }
    } catch {
      setError("An error occurred during signup");
      setLoading(false);
    }
  };

  return (
    <div
      className="bg-[#0e0e0e] min-h-screen flex flex-col items-center justify-center p-6 md:p-[40px] text-[#e5e2e1] selection:bg-[#6dfe9c] selection:text-[#00210c] font-['Hanken_Grotesk'] relative"
      style={{
        backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.9)), url('/screen.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        backgroundBlendMode: "overlay",
      }}
    >
      <style>{`
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0e0e0e; }
        ::-webkit-scrollbar-thumb { background: #353534; }
      `}</style>
      {/* Atmospheric Background Element */}
      <div className="fixed inset-0 pointer-events-none opacity-20 overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#ffffff] rounded-full blur-[160px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-[#6dfe9c] rounded-full blur-[140px]"></div>
      </div>

      <main className="relative z-10 w-full max-w-[440px] md:max-w-[600px] flex flex-col items-center animate-in fade-in duration-700">
        {/* TopAppBar Content (Brand Identity) */}
        <header className="w-full flex flex-col items-center mb-[32px] animate-in fade-in slide-in-from-top duration-700">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="font-['Libre_Caslon_Text'] text-4xl md:text-7xl tracking-wider text-[#ffffff] uppercase text-center m-0">
              SITESYNC
            </h1>
          </div>
          <p className="text-[12px] uppercase tracking-[0.2em] text-[#c4c7c8] text-center font-semibold m-0">
            ADMIN REGISTRATION
          </p>
        </header>

        {/* Signup Card */}
        <section className="w-full max-w-[600px] bg-[#1c1b1b] border border-[#2a2a2a] p-8 md:p-12 flex flex-col gap-[32px] shadow-2xl animate-in fade-in zoom-in-95 duration-1000">
          <form className="flex flex-col gap-[16px]" onSubmit={handleSubmit}>
            
            {/* Admin Name Input */}
            <div className="flex flex-col gap-[8px] group/inputwrap">
              <label
                className="text-[12px] uppercase tracking-widest text-[#c4c7c8] font-semibold"
                htmlFor="name"
              >
                FULL NAME
              </label>
              <div className="relative group transition-transform duration-300 group-focus-within/inputwrap:scale-[1.01]">
                <input
                  className="w-full bg-[#0e0e0e] border-[#2a2a2a] border focus:border-[#ffffff] focus:ring-0 text-[16px] leading-[24px] p-[16px] transition-all duration-300 placeholder:text-[#353534] outline-none rounded-none"
                  id="name"
                  placeholder="John Doe"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="flex flex-col gap-[8px] group/inputwrap">
              <label
                className="text-[12px] uppercase tracking-widest text-[#c4c7c8] font-semibold"
                htmlFor="email"
              >
                EMAIL
              </label>
              <div className="relative group transition-transform duration-300 group-focus-within/inputwrap:scale-[1.01]">
                <input
                  className="w-full bg-[#0e0e0e] border-[#2a2a2a] border focus:border-[#ffffff] focus:ring-0 text-[16px] leading-[24px] p-[16px] transition-all duration-300 placeholder:text-[#353534] outline-none rounded-none"
                  id="email"
                  placeholder="you@company.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-[8px] group/inputwrap">
              <label
                className="text-[12px] uppercase tracking-widest text-[#c4c7c8] font-semibold"
                htmlFor="password"
              >
                PASSWORD
              </label>
              <div className="relative group transition-transform duration-300 group-focus-within/inputwrap:scale-[1.01]">
                <input
                  className="w-full bg-[#0e0e0e] border-[#2a2a2a] border focus:border-[#ffffff] focus:ring-0 text-[16px] leading-[24px] p-[16px] transition-all duration-300 placeholder:text-[#353534] outline-none rounded-none"
                  id="password"
                  placeholder="••••••••"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Organization Name Input */}
            <div className="flex flex-col gap-[8px] group/inputwrap">
              <label
                className="text-[12px] uppercase tracking-widest text-[#c4c7c8] font-semibold"
                htmlFor="orgName"
              >
                ORGANIZATION NAME
              </label>
              <div className="relative group transition-transform duration-300 group-focus-within/inputwrap:scale-[1.01]">
                <input
                  className="w-full bg-[#0e0e0e] border-[#2a2a2a] border focus:border-[#ffffff] focus:ring-0 text-[16px] leading-[24px] p-[16px] transition-all duration-300 placeholder:text-[#353534] outline-none rounded-none"
                  id="orgName"
                  placeholder="Acme Builders"
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Organization Address Input */}
            <div className="flex flex-col gap-[8px] group/inputwrap">
              <label
                className="text-[12px] uppercase tracking-widest text-[#c4c7c8] font-semibold"
                htmlFor="orgAddress"
              >
                ORGANIZATION ADDRESS
              </label>
              <div className="relative group transition-transform duration-300 group-focus-within/inputwrap:scale-[1.01]">
                <input
                  className="w-full bg-[#0e0e0e] border-[#2a2a2a] border focus:border-[#ffffff] focus:ring-0 text-[16px] leading-[24px] p-[16px] transition-all duration-300 placeholder:text-[#353534] outline-none rounded-none"
                  id="orgAddress"
                  placeholder="123 Construction Ave"
                  type="text"
                  value={orgAddress}
                  onChange={(e) => setOrgAddress(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="text-[12px] text-[#ffb4ab] mt-2 font-semibold bg-[#93000a] bg-opacity-20 p-2 border border-[#93000a]">
                {error}
              </div>
            )}

            {/* Action Button */}
            <button
              className="mt-[8px] w-full bg-[#ffffff] text-[#2f3131] text-[18px] leading-[24px] font-semibold py-[16px] uppercase tracking-[0.15em] hover:bg-[#c4c7c8] transition-all active:scale-[0.98] duration-200 flex justify-center items-center rounded-none border-none cursor-pointer"
              type="submit"
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "CREATE ACCOUNT"}
            </button>
            <div className="flex justify-center mt-2">
              <span className="text-[12px] text-[#c4c7c8]">
                Already have an account?{" "}
                <a href="/login" className="text-[#ffffff] hover:underline font-semibold">
                  Sign in
                </a>
              </span>
            </div>
          </form>

          {/* Status Indicator (Internal to Card) */}
          <footer className="flex justify-between items-center pt-[16px] border-t border-[#2a2a2a]">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6dfe9c] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6dfe9c] shadow-[0_0_8px_#6dfe9c]"></span>
              </span>
              <span className="text-[10px] text-[#c4c7c8] uppercase tracking-tighter font-semibold">
                Systems normal
              </span>
            </div>
            <span className="text-[10px] text-[#353534] uppercase font-semibold">
              v2.4
            </span>
          </footer>
        </section>

      </main>

      {/* Visual Polish: Scanner Line Effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-[0.03] z-50">
        <div
          ref={scannerRef}
          className="w-full h-[2px] bg-white shadow-[0_0_15px_white] absolute"
        ></div>
      </div>
    </div>
  );
}
