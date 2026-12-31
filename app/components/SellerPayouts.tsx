"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useAlert } from "@/app/context/AlertContext";
import { api } from "@/app/lib/api";

interface Payout {
  orderId: string;
  item: string;
  seller: { name: string };
  shippingHeld: number;
  areisFee: number;
  stripeFee: number;
  sellerNet: number;
  transferStatus: "held" | "pending" | "failed";
  transferError: string | null;
  blockedReason: string | null;
  deliveryStatus: string;
}

const money = (value: number) => `$${value.toFixed(2)}`;

/** What AREIS still owes sellers on sales it charged itself. */
export default function SellerPayouts({
  onSent,
  refreshKey,
}: {
  onSent?: () => void;
  /** Change it to load the list again, e.g. after a refund. */
  refreshKey?: number;
}) {
  const { showAlert, showConfirm } = useAlert();
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [error, setError] = useState<string>();
  const [releasing, setReleasing] = useState<string>();

  const load = useCallback(async () => {
    try {
      setPayouts((await api.orders.payouts()) ?? []);
      setError(undefined);
    } catch (err: any) {
      setError(err?.message || "Failed to load seller payouts.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load, refreshKey]);

  const release = (payout: Payout) => {
    showConfirm(
      `Send ${money(payout.sellerNet)} to ${payout.seller.name} now? The order is "${payout.deliveryStatus}", so AREIS carries the risk if the buyer asks for a refund.`,
      async () => {
        setReleasing(payout.orderId);
        try {
          await api.orders.releasePayout(payout.orderId);
          showAlert("Payout sent to the seller", "success");
          onSent?.();
        } catch (err: any) {
          showAlert(err?.message || "Failed to send the payout.", "error");
        } finally {
          setReleasing(undefined);
          load();
        }
      },
      "Send payout"
    );
  };

  if (error) return <p className="text-sm text-red-400">{error}</p>;
  if (payouts.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-zinc-50 text-base font-semibold">Seller payouts waiting</h2>
        <p className="text-zinc-500 text-sm">Sent on their own once delivery is confirmed.</p>
      </div>
      <div className="bg-surface border border-white/5 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 text-zinc-500 text-xs">
              <th className="px-6 py-4 font-medium">Item</th>
              <th className="px-6 py-4 font-medium">Seller</th>
              <th className="px-6 py-4 font-medium">Seller gets</th>
              <th className="px-6 py-4 font-medium">Kept by AREIS</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {payouts.map((p) => {
              const note = p.blockedReason || p.transferError;
              return (
                <tr key={p.orderId} className="text-zinc-300">
                  <td className="px-6 py-4 font-medium">{p.item}</td>
                  <td className="px-6 py-4">{p.seller.name}</td>
                  <td className="px-6 py-4 tabular-nums">{money(p.sellerNet)}</td>
                  <td className="px-6 py-4 tabular-nums text-zinc-500">
                    {money(p.areisFee)} fee + {money(p.shippingHeld)} shipping
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize">{p.transferStatus}</span>
                    <span className="text-zinc-500"> · {p.deliveryStatus.replace(/_/g, " ")}</span>
                    {note ? <p className="text-xs text-amber-400 max-w-xs">{note}</p> : null}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => release(p)}
                      disabled={releasing === p.orderId || Boolean(p.blockedReason) || p.transferStatus === "pending"}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-well border border-white/5 hover:border-accent/30 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {releasing === p.orderId ? <Loader2 className="animate-spin" size={14} /> : null}
                      Send now
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
