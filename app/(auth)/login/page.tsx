"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { api } from "@/app/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.auth.login(email, password);
      if (res.success) {
        // Use replace so the login page is removed from browser history
        router.replace("/overview");
      } else {
        setError("Invalid credentials. Please verify your email and password.");
      }
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50">Sign in</h1>
        <p className="text-zinc-500 text-sm">Use your ARIES admin account</p>
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-6 sm:p-8">
        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Email</label>
            <div className="relative group">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-accent-fg transition-colors" size={16} />
              <input
                required
                type="email"
                placeholder="name@areisco.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-well border border-white/10 rounded-lg h-11 pl-10 pr-3 text-sm text-zinc-100 focus:outline-none focus:border-accent transition-colors placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm text-zinc-400">Password</label>
              <Link href="/forgot" className="text-sm text-accent-fg hover:text-zinc-100 transition-colors">
                Forgot password
              </Link>
            </div>
            <div className="relative group">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-accent-fg transition-colors" size={16} />
              <input
                required
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-well border border-white/10 rounded-lg h-11 pl-10 pr-3 text-sm text-zinc-100 focus:outline-none focus:border-accent transition-colors placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              id="remember"
              className="w-4 h-4 rounded border-white/10 bg-well text-accent-fg focus:ring-accent focus:ring-offset-black"
            />
            <label htmlFor="remember" className="text-sm text-zinc-400 select-none">Remember for 30 days</label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 text-white h-11 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            {loading ? (
              <>
                Signing in
                <Loader2 size={16} className="animate-spin" />
              </>
            ) : (
              <>
                Sign in
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>

      <p className="text-zinc-500 text-sm">
        Don&apos;t have access?{" "}
        <a href="#" className="text-zinc-300 hover:text-zinc-100 underline-offset-4 hover:underline">Contact your administrator</a>
      </p>
    </div>
  );
}
