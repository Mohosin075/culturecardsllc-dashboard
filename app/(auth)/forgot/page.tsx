"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="space-y-8 text-center animate-in fade-in zoom-in duration-300">
        <div className="flex justify-center">
          <div className="w-14 h-14 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center">
            <CheckCircle2 size={28} />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Check your email</h1>
          <p className="text-zinc-500 text-sm px-4">
            We&apos;ve sent a password reset link to <span className="text-zinc-200 font-semibold">admin@culture.com</span>
          </p>
        </div>
        <div className="bg-surface border border-white/5 rounded-2xl p-6 sm:p-8">
           <Link
            href="/login"
            className="w-full bg-zinc-100 text-zinc-950 hover:bg-white h-11 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            Back to sign in
          </Link>
          <button 
            onClick={() => setIsSubmitted(false)}
            className="w-full text-zinc-500 text-sm font-medium mt-6 hover:text-white transition-colors"
          >
            Didn&apos;t receive the email? <span className="text-accent-fg font-semibold">Click to resend</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Reset your password</h1>
        <p className="text-zinc-500 text-sm">Enter your admin email and we&apos;ll send a reset link</p>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Email</label>
            <div className="relative group">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-accent-fg transition-colors" size={16} />
              <input
                required
                type="email"
                placeholder="Enter your email"
                className="w-full bg-well border border-white/10 rounded-lg h-11 pl-10 pr-3 text-sm text-zinc-100 focus:outline-none focus:border-accent transition-colors placeholder:text-zinc-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-accent hover:bg-accent-hover text-white h-11 rounded-lg text-sm font-medium transition-colors active:scale-[0.98]"
          >
            Send reset link
          </button>

          <Link
            href="/login"
            className="w-full flex items-center justify-center gap-2 text-zinc-500 hover:text-white text-sm font-semibold transition-colors pt-2"
          >
            <ArrowLeft size={16} />
            Back to sign in
          </Link>
        </form>
      </div>
    </div>
  );
}
