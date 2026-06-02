"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { HardHat, Loader2 } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password");
        setLoading(false);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("An error occurred during login");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0a0a0a]">
      <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] opacity-20" />

      <div className="z-20 w-full max-w-sm border border-[#222] bg-[#111] p-8">
        <div className="mb-8 flex flex-col items-center">
          <HardHat className="mb-4 h-12 w-12 text-white" strokeWidth={1.5} />
          <h1 className="text-lg font-bold tracking-widest text-white">
            MANJUMMEL
          </h1>
          <p className="text-xs tracking-widest text-[#666]">REPORTS</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs uppercase text-[#666]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white focus:border-[#444] focus:outline-none"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs uppercase text-[#666]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white focus:border-[#444] focus:outline-none"
              required
            />
          </div>

          {error ? (
            <div className="mt-2 border-l-2 border-[#444] pl-2 text-xs text-[#666]">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center bg-white py-2 text-xs uppercase tracking-widest text-black hover:bg-[#ccc] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
