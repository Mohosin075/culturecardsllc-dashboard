"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      router.push("/login");
    }, 3000);
  };

  if (isSuccess) {
    return (
      <div className="space-y-8 text-center animate-in fade-in zoom-in duration-300">
        <div className="flex justify-center">
          <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center">
            <CheckCircle2 size={40} />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Password reset</h1>
          <p className="text-zinc-500 text-sm">
            Your password has been successfully reset. Redirecting to sign in
          </p>
        </div>
        <div className="bg-surface border border-white/5 rounded-2xl p-6 sm:p-8">
           <Link
            href="/login"
            className="w-full bg-accent text-white h-11 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            Go to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Set New Password</h1>
        <p className="text-zinc-500 text-sm">Must be at least 8 characters long.</p>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleReset} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">New Password</label>
            <div className="relative group">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-accent-fg transition-colors" size={16} />
              <input
                required
                type="password"
                placeholder="••••••••"
                className="w-full bg-well border border-white/10 rounded-lg h-11 pl-10 pr-3 text-sm text-zinc-100 focus:outline-none focus:border-accent transition-colors placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Confirm New Password</label>
            <div className="relative group">
              <ShieldCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-accent-fg transition-colors" size={16} />
              <input
                required
                type="password"
                placeholder="••••••••"
                className="w-full bg-well border border-white/10 rounded-lg h-11 pl-10 pr-3 text-sm text-zinc-100 focus:outline-none focus:border-accent transition-colors placeholder:text-zinc-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-accent hover:bg-accent-hover text-white h-11 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            Reset Password
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
