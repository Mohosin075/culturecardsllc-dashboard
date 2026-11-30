"use client";

import React, { useEffect } from "react";
import ErrorState from "@/app/components/ErrorState";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { 
  Users, 
  ShoppingBag, 
  Radio, 
  Repeat, 
  DollarSign, 
  AlertTriangle,
  Loader2
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/store/store";
import { fetchOverview } from "@/app/store/slices/overviewSlice";

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  "total users": Users,
  "active sellers": ShoppingBag,
  "live streams now": Radio,
  "total trades today": Repeat,
  "total revenue": DollarSign,
  "pending disputes": AlertTriangle,
};

const getIconByName = (name: string) => {
  return iconMap[name.toLowerCase()] || Users;
};

// Each stat card's icon tint carries meaning: brand for people, green for money,
// red only while something is live, orange only while disputes are waiting.
const getTone = (stat: any) => {
  const name = String(stat.name || "").toLowerCase();
  const n = Number(String(stat.value ?? "").replace(/[^0-9.-]/g, "")) || 0;
  if (name.includes("live")) return { tile: n > 0 ? "bg-red-500/15 text-red-400" : "bg-white/[0.05] text-zinc-500" };
  if (name.includes("dispute")) return { tile: n > 0 ? "bg-orange-500/15 text-orange-400" : "bg-white/[0.05] text-zinc-500" };
  if (name.includes("revenue")) return { tile: "bg-emerald-500/15 text-emerald-400" };
  if (name.includes("trade")) return { tile: "bg-sky-500/15 text-sky-400" };
  if (name.includes("seller")) return { tile: "bg-amber-400/15 text-amber-300" };
  return { tile: "bg-accent/20 text-accent-fg" };
};

const COLORS = ["#8B9BFF", "#FFB800"];
// ARIES brand palette, one hue per bar
const BAR_COLORS = ["#8B9BFF", "#FFB800", "#22C55E", "#BD8BFF", "#38BDF8", "#FB7185"];

export default function OverviewPage() {
  const dispatch = useAppDispatch();
  const { data, loading } = useAppSelector((state) => state.overview);

  useEffect(() => {
    dispatch(fetchOverview());
  }, [dispatch]);

  const overviewError = useAppSelector((state: any) => state.overview.error);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-accent-fg" size={40} />
      </div>
    );
  }

  if (overviewError || !data) {
    return <ErrorState message={overviewError || undefined} onRetry={() => dispatch(fetchOverview())} />;
  }

  const {
    stats = [],
    revenueData = [],
    growthData = [],
    ratioData = [],
    recentOrders = [],
    recentTrades = [],
    flaggedActivities = [],
  } = data || {};

  return (
    <div className="space-y-6 sm:space-y-6 sm:space-y-8 pb-12">
      <h1 className="text-zinc-50 text-2xl sm:text-[28px] font-semibold tracking-tight leading-tight">Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat: any) => {
          const Icon = getIconByName(stat.name);
          return (
            <div key={stat.name} className="flex min-h-[112px] flex-col justify-between gap-4 rounded-xl border border-white/[0.06] bg-surface p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] leading-5 text-zinc-400">{stat.name}</p>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${getTone(stat).tile}`}>
                  <Icon size={16} />
                </span>
              </div>
              <p className="text-2xl font-medium tabular-nums text-zinc-50 sm:text-[28px] leading-none">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Middle Section */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Revenue Chart */}
        <div className="bg-surface border border-white/[0.06] p-4 sm:p-6 rounded-xl space-y-4 lg:col-span-2">
          <h2 className="text-base font-medium text-zinc-100">Revenue, last 7 days</h2>
          <div className="h-[240px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#71717a', fontSize: 12, fontFamily: 'var(--font-geist-mono)'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#71717a', fontSize: 12, fontFamily: 'var(--font-geist-mono)'}} />
                <Tooltip
                  cursor={false}
                  contentStyle={{backgroundColor: '#19191b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: 13}}
                  itemStyle={{color: '#fff'}}
                />
                <Line type="monotone" dataKey="revenue" stroke="#9AA7FF" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: "#9AA7FF", strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Growth Chart */}
        <div className="bg-surface border border-white/[0.06] p-4 sm:p-6 rounded-xl space-y-4 lg:col-span-3 lg:order-last">
          <h2 className="text-base font-medium text-zinc-100">User growth</h2>
          <div className="h-[240px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#71717a', fontSize: 12, fontFamily: 'var(--font-geist-mono)'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#71717a', fontSize: 12, fontFamily: 'var(--font-geist-mono)'}} />
                <Tooltip
                  cursor={false}
                  contentStyle={{backgroundColor: '#19191b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: 13}}
                  itemStyle={{color: '#fff'}}
                />
                <Bar dataKey="users" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {growthData.map((_: any, i: number) => (
                    <Cell key={`bar-${i}`} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trade Ratio Chart */}
        <div className="bg-surface border border-white/[0.06] p-4 sm:p-6 rounded-xl space-y-4">
          <h2 className="text-base font-medium text-zinc-100">Trades vs purchases</h2>
          <div className="h-[240px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ratioData}
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={2}
                  dataKey="value"
                >
                  {ratioData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  cursor={false}
                  contentStyle={{backgroundColor: '#19191b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', fontSize: 13}}
                  itemStyle={{color: '#fff'}}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Activity Section */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
        {/* Recent Orders */}
        <div className="bg-surface border border-white/[0.06] p-4 sm:p-6 rounded-xl space-y-4">
          <h2 className="text-base font-medium text-zinc-100">Recent orders</h2>
          <div className="space-y-3">
            {recentOrders.map((order: any) => (
              <div key={order.id} className="p-3 bg-well border border-white/[0.04] rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-mono text-zinc-500">{order.id}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${order.statusColor}`}>{order.status}</span>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{order.item}</p>
                    <p className="text-[11px] text-zinc-500">{order.user}</p>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-emerald-400">{order.price}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Trades */}
        <div className="bg-surface border border-white/[0.06] p-4 sm:p-6 rounded-xl space-y-4">
          <h2 className="text-base font-medium text-zinc-100">Recent trades</h2>
          <div className="space-y-3">
            {recentTrades.map((trade: any) => (
              <div key={trade.id} className="p-3 bg-well border border-white/[0.04] rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-mono text-zinc-500">{trade.id}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${trade.statusColor}`}>{trade.status}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-200">{trade.items}</p>
                  <p className="text-[11px] text-zinc-500">{trade.users}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flagged Activities */}
        <div className="bg-surface border border-white/[0.06] p-4 sm:p-6 rounded-xl space-y-4">
          <h2 className="text-base font-medium text-zinc-100">Flagged activity</h2>
          <div className="space-y-3">
            {flaggedActivities.map((activity: any, i: number) => (
              <div key={i} className="p-3 bg-well border border-white/[0.04] rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-sm font-medium text-zinc-200">@{activity.user}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${activity.color}`}>{activity.level}</span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-tight">{activity.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
