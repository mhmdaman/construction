"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { changePassword } from "@/actions/user.actions";

export function ChangePasswordForm({ userId }: { userId: string }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await changePassword(userId, currentPassword, newPassword);
      if (!res.success) {
        toast.error(res.error);
      } else {
        toast.success("Password changed successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      toast.error("Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-xs uppercase text-[#666]">Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white focus:border-[#444] focus:outline-none"
          required
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs uppercase text-[#666]">New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white focus:border-[#444] focus:outline-none"
          required
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs uppercase text-[#666]">Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border border-[#222] bg-[#0a0a0a] p-2 text-sm text-white focus:border-[#444] focus:outline-none"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 flex items-center justify-center bg-white px-6 py-2 text-xs uppercase tracking-widest text-black hover:bg-[#ccc] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Change Password"}
      </button>
    </form>
  );
}
