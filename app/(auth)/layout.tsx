import React from "react";
import BrandMark from "@/app/components/BrandMark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col px-5 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-[400px]">
        <BrandMark size="lg" />
      </div>
      <div className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
      <p className="mx-auto w-full max-w-[400px] text-xs text-zinc-600">ARIES · live card auctions</p>
    </div>
  );
}
