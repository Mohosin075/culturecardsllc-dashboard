"use client";

import React, { useEffect, useState } from "react";
import { 
  ShoppingCart, 
  Repeat, 
  AlertTriangle, 
  Bell, 
  CheckCircle2, 
  Loader2, 
  RefreshCw, 
  Calendar,
  Inbox,
  ShieldAlert,
  Info
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/store/store";
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type SystemNotification,
} from "@/app/store/slices/notificationsSlice";
import ErrorState from "@/app/components/ErrorState";

const categoryConfig: Record<string, { 
  icon: React.ComponentType<{ size?: number; className?: string }>; 
  badge: string; 
  iconBg: string; 
  borderGlow: string;
}> = {
  order: {
    icon: ShoppingCart,
    badge: "bg-accent/10 text-accent-fg border border-accent/20",
    iconBg: "bg-accent/10 text-accent-fg",
    borderGlow: "hover:border-white/10",
  },
  trade: {
    icon: Repeat,
    badge: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
    iconBg: "bg-white/[0.04] text-purple-400",
    borderGlow: "hover:border-white/10",
  },
  dispute: {
    icon: AlertTriangle,
    badge: "bg-red-500/10 text-red-400 border border-red-500/20",
    iconBg: "bg-white/[0.04] text-red-400",
    borderGlow: "hover:border-white/10",
  },
  system: {
    icon: Bell,
    badge: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    iconBg: "bg-white/[0.04] text-amber-400",
    borderGlow: "hover:border-white/10",
  },
};

const getCategoryStyles = (type: string) => {
  return categoryConfig[type?.toLowerCase()] || {
    icon: Bell,
    badge: "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
    iconBg: "bg-white/[0.04] text-zinc-400",
    borderGlow: "hover:border-white/10",
  };
};

const formatNotificationTime = (dateStr: string) => {
  const dateVal = new Date(dateStr);
  if (isNaN(dateVal.getTime())) return dateStr;

  const now = new Date();
  const diffMs = now.getTime() - dateVal.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return dateVal.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

export default function NotificationsPage() {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.notifications);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchNotifications());
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleMarkAllRead = async () => {
    dispatch(markAllNotificationsRead());
  };

  const handleMarkSingleRead = (e: React.MouseEvent, id: string | number) => {
    e.stopPropagation(); // prevent card click triggers
    dispatch(markNotificationRead(id));
  };

  // Adapt notification objects
  const notifications = items.map((item: SystemNotification, i: number) => ({
    id: item.id || i,
    title: item.title,
    category: item.category || (item.read ? "Processed" : "Unread"),
    content: item.text,
    time: item.date || "Just now",
    type: item.type || "system",
    isUnread: !item.read,
  }));

  // Filtering
  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "all") return true;
    if (activeTab === "unread") return n.isUnread;
    return n.type.toLowerCase() === activeTab;
  });

  // Category counts
  const allCount = notifications.length;
  const unreadCount = notifications.filter((n) => n.isUnread).length;
  const orderCount = notifications.filter((n) => n.type.toLowerCase() === "order").length;
  const tradeCount = notifications.filter((n) => n.type.toLowerCase() === "trade").length;
  const disputeCount = notifications.filter((n) => n.type.toLowerCase() === "dispute").length;
  const systemCount = notifications.filter((n) => n.type.toLowerCase() === "system").length;

  // Group notifications chronologically
  const groupNotifications = (list: typeof filteredNotifications) => {
    const today: typeof filteredNotifications = [];
    const yesterday: typeof filteredNotifications = [];
    const earlier: typeof filteredNotifications = [];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);

    list.forEach(notif => {
      const dateVal = new Date(notif.time);
      if (isNaN(dateVal.getTime())) {
        today.push(notif); // Relative times go to Today
      } else {
        if (dateVal >= todayStart) {
          today.push(notif);
        } else if (dateVal >= yesterdayStart) {
          yesterday.push(notif);
        } else {
          earlier.push(notif);
        }
      }
    });

    return { today, yesterday, earlier };
  };

  const grouped = groupNotifications(filteredNotifications);

  if (loading && !refreshing) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-64 bg-zinc-800 rounded-lg"></div>
            <div className="h-4 w-32 bg-zinc-800/60 rounded-md"></div>
          </div>
          <div className="flex gap-2">
            <div className="h-10 w-10 bg-zinc-800 rounded-xl"></div>
            <div className="h-10 w-36 bg-zinc-800 rounded-xl"></div>
          </div>
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-zinc-900 border border-white/5 rounded-xl"></div>
          ))}
        </div>

        {/* Tabs Skeleton */}
        <div className="h-10 bg-zinc-900 rounded-xl w-full"></div>

        {/* List Skeleton */}
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-5 bg-zinc-900/40 border border-white/5 rounded-xl h-24"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => dispatch(fetchNotifications())} />;
  }

  const renderSection = (title: string, list: typeof filteredNotifications) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 px-1 text-xs text-zinc-400">
          <Calendar size={12} />
          <span>{title}</span>
        </div>
        <div className="space-y-3">
          {list.map((notif) => {
            const { icon: Icon, badge: badgeClass, iconBg: iconBgClass, borderGlow: glowClass } = getCategoryStyles(notif.type);
            return (
              <div
                key={notif.id}
                onClick={() => notif.isUnread && dispatch(markNotificationRead(notif.id))}
                className={`group relative p-4 sm:p-5 bg-surface border rounded-xl transition-colors duration-300 cursor-pointer ${
                  notif.isUnread 
                    ? "border-white/10" 
                    : "border-white/5"
                } ${glowClass}`}
              >
                {/* Unread marker */}
                {notif.isUnread && (
                  <span className="absolute left-0 top-4 bottom-4 w-0.5 bg-accent rounded-r-full" />
                )}

                <div className="flex gap-3 sm:gap-4">
                  {/* Left Side: Category Icon Container */}
                  <div className={`w-9 h-9 ${iconBgClass} rounded-lg flex items-center justify-center shrink-0`}>
                    <Icon size={16} />
                  </div>

                  {/* Middle Content Section */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className={`font-medium text-sm transition-colors ${notif.isUnread ? 'text-zinc-50' : 'text-zinc-300'}`}>
                            {notif.title}
                          </h3>
                          <span className={`text-[11px] capitalize px-2 py-0.5 rounded-full ${badgeClass}`}>
                            {notif.category}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-zinc-500 whitespace-nowrap pt-0.5 shrink-0">
                        {formatNotificationTime(notif.time)}
                      </span>
                    </div>

                    <p className="text-zinc-400 text-sm leading-relaxed mt-1.5 sm:pr-8">
                      {notif.content}
                    </p>
                  </div>

                  {/* Right Side Hover Actions */}
                  {notif.isUnread && (
                    <div className="flex items-center self-center shrink-0 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200 pl-1">
                      <button
                        onClick={(e) => handleMarkSingleRead(e, notif.id)}
                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-accent-hover/20 text-zinc-400 hover:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer active:scale-[0.97]"
                        title="Mark as read"
                      >
                        <CheckCircle2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl space-y-6 sm:space-y-7">
      {/* Header Container */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ">
        <div>
          <h1 className="text-zinc-50 text-2xl sm:text-[28px] font-semibold tracking-tight leading-tight flex items-center gap-3">
            Notifications
            <span className="text-sm font-normal text-zinc-500 tabular-nums">
              {unreadCount} unread
            </span>
          </h1>
          <p className="text-zinc-500 text-sm mt-1.5 leading-relaxed">
            Orders, disputes and trade activity across ARIES
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleRefresh}
            className="w-10 h-10 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-lg border border-white/5 flex items-center justify-center transition-colors cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={16} className={`${refreshing ? "animate-spin text-accent-fg" : ""}`} />
          </button>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="bg-accent hover:bg-accent-hover active:scale-[0.97] text-white h-10 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Summary Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total */}
        <div className="bg-surface border border-white/5 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">All</span>
            <p className="text-2xl font-medium tabular-nums text-zinc-50">{allCount}</p>
          </div>
          <Inbox size={16} className="shrink-0 text-zinc-600" />
        </div>

        {/* Card 2: Unread */}
        <div className="bg-surface border border-white/5 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">Unread</span>
            <p className="text-2xl font-medium tabular-nums text-zinc-50">{unreadCount}</p>
          </div>
          <Bell size={16} className="shrink-0 text-zinc-600" />
        </div>

        {/* Card 3: Active Disputes */}
        <div className="bg-surface border border-white/5 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">Disputes</span>
            <p className="text-2xl font-medium tabular-nums text-zinc-50">{disputeCount}</p>
          </div>
          <ShieldAlert size={16} className="shrink-0 text-zinc-600" />
        </div>

        {/* Card 4: Orders */}
        <div className="bg-surface border border-white/5 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs text-zinc-400">Orders</span>
            <p className="text-2xl font-medium tabular-nums text-zinc-50">{orderCount}</p>
          </div>
          <ShoppingCart size={16} className="shrink-0 text-zinc-600" />
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex gap-2 border-b border-white/5 pb-2 overflow-x-auto scrollbar-none">
        {[
          { key: "all", label: "All", count: allCount },
          { key: "unread", label: "Unread", count: unreadCount },
          { key: "order", label: "Orders", count: orderCount },
          { key: "trade", label: "Trades", count: tradeCount },
          { key: "dispute", label: "Disputes", count: disputeCount },
          { key: "system", label: "System", count: systemCount },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 h-9 px-3 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer border ${
              activeTab === tab.key
                ? "bg-accent border-accent text-white"
                : "bg-transparent border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]"
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded-md ${
              activeTab === tab.key ? "bg-white/20 text-white" : "bg-white/[0.05] text-zinc-500"
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Notification Lists Grouped Chronologically */}
      <div className="space-y-6">
        {filteredNotifications.length === 0 ? (
          <div className="relative overflow-hidden bg-surface border border-white/5 rounded-2xl p-16 text-center flex flex-col items-center justify-center space-y-5">
            {/* Visual background glows */}
            
            <div className="w-16 h-16 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500 relative z-10">
              <Bell size={28} className="text-zinc-600" />
            </div>
            
            <div className="space-y-2 relative z-10">
              <h3 className="text-base font-medium text-zinc-200">All caught up</h3>
              <p className="text-sm text-zinc-500 max-w-sm mx-auto leading-relaxed">
                {activeTab === "all" 
                  ? "Nothing new right now" 
                  : `No ${activeTab} notifications`}
              </p>
            </div>
            
            {activeTab !== "all" && (
              <button
                onClick={() => setActiveTab("all")}
                className="relative z-10 text-xs text-accent-fg hover:text-zinc-100 border-b border-accent/20 hover:border-accent/40 pb-0.5 transition-colors cursor-pointer font-semibold"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-7">
            {renderSection("Today", grouped.today)}
            {renderSection("Yesterday", grouped.yesterday)}
            {renderSection("Earlier", grouped.earlier)}
          </div>
        )}
      </div>
    </div>
  );
}
