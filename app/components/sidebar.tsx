"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Handshake,
  Users,
  ShieldCheck,
  Package,
  Radio,
  Repeat,
  ShoppingCart,
  AlertTriangle,
  DollarSign,
  Zap,
  LayoutGrid,
  House,
  Bell,
  BarChart3,
  Settings,
  LogOut,
  FileText,
  Gift,
  Undo2,
  HandCoins,
  Menu,
  X,
} from "lucide-react";
import { api, useApiStatus } from "@/app/lib/api";
import BrandMark from "@/app/components/BrandMark";

const sections = [
  {
    label: null,
    items: [{ name: "Overview", icon: LayoutDashboard, href: "/overview" }],
  },
  {
    label: "People",
    items: [
      { name: "Users", icon: Users, href: "/users" },
      { name: "Seller verification", icon: ShieldCheck, href: "/seller-verification" },
      { name: "Partners", icon: Handshake, href: "/partners" },
    ],
  },
  {
    label: null,
    items: [
      { name: "Listings", icon: Package, href: "/listings" },
      { name: "Live streams", icon: Radio, href: "/live-streams" },
      { name: "Orders", icon: ShoppingCart, href: "/orders" },
      { name: "Trades", icon: Repeat, href: "/trades" },
      { name: "Boosted listings", icon: Zap, href: "/boosted-listings" },
      { name: "Giveaway", icon: Gift, href: "/giveaway" },
    ],
  },
  {
    label: "Money",
    items: [
      { name: "Payments", icon: DollarSign, href: "/payments" },
      { name: "Tips", icon: HandCoins, href: "/tips" },
      { name: "Refunds", icon: Undo2, href: "/refunds" },
      { name: "Disputes", icon: AlertTriangle, href: "/disputes" },
    ],
  },
  {
    label: "Platform",
    items: [
      { name: "Home page", icon: House, href: "/home-page" },
      { name: "Categories", icon: LayoutGrid, href: "/categories" },
      { name: "Notifications", icon: Bell, href: "/notifications" },
      { name: "Reports", icon: BarChart3, href: "/reports" },
      { name: "Terms & privacy", icon: FileText, href: "/legal" },
      { name: "Settings", icon: Settings, href: "/settings" },
    ],
  },
];

const allItems = sections.flatMap((s) => s.items);

function NavContent({ pathname, onLogout }: { pathname: string; onLogout: () => void }) {
  const isLive = useApiStatus();

  return (
    <>
      <nav className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-4">
        {sections.map((section, i) => (
          <div key={section.label ?? i} className={i === 0 ? "pt-2" : "pt-6"}>
            {section.label && (
              <p className="px-3 pb-2 text-xs text-zinc-500">{section.label}</p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors duration-150 ${
                      isActive
                        ? "bg-accent text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                    }`}
                  >
                    <item.icon
                      size={16}
                      strokeWidth={1.75}
                      className={`shrink-0 ${isActive ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"}`}
                    />
                    <span className="truncate">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] px-3 py-3 space-y-1">
        <div className="flex h-9 items-center justify-between px-3 text-xs text-zinc-500">
          <span>API</span>
          <span className="inline-flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-emerald-400" : "bg-amber-400"}`} />
            <span className={isLive ? "text-zinc-300" : "text-amber-300"}>{isLive ? "Connected" : "Demo data"}</span>
          </span>
        </div>
        <button
          onClick={onLogout}
          className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-zinc-400 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={16} strokeWidth={1.75} className="shrink-0" />
          <span>Log out</span>
        </button>
      </div>
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await api.auth.logout();
    router.push("/login");
  };

  // Close the drawer whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock page scroll while the drawer is open on small screens
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = allItems.find((i) => pathname === i.href || pathname.startsWith(i.href + "/"));

  return (
    <>
      {/* Top bar, phones and tablets */}
      <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-white/[0.06] bg-rail/95 px-4 backdrop-blur">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          aria-expanded={open}
          className="-ml-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 transition-colors hover:bg-white/[0.06]"
        >
          <Menu size={18} strokeWidth={1.75} />
        </button>
        <BrandMark />
        {current && (
          <span className="ml-auto truncate text-sm text-zinc-400">{current.name}</span>
        )}
      </header>

      {/* Drawer overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`lg:hidden fixed inset-0 z-40 bg-black/60 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[85vw] flex-col border-r border-white/[0.06] bg-rail transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-60 lg:max-w-none lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Main navigation"
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-6">
          <BrandMark />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden -mr-2 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        <NavContent pathname={pathname} onLogout={handleLogout} />
      </aside>
    </>
  );
}
