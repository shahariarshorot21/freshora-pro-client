"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  DashboardShell,
  adminLinks,
  managerLinks,
} from "@/components/dashboard/dashboard-shell";
import { orderService } from "@/services/order.service";
import { formatDate, formatPrice, getErrorMessage } from "@/lib/utils";
import type { PaymentRecord } from "@/types";

interface PaymentListProps {
  role: "admin" | "store_manager";
  title: string;
  subtitle: string;
}

const STATUS_TONES: Record<string, string> = {
  paid: "text-emerald-700 bg-emerald-50 border-emerald-200",
  pending: "text-amber-700 bg-amber-50 border-amber-200",
  failed: "text-rose-700 bg-rose-50 border-rose-200",
  cancelled: "text-slate-600 bg-slate-100 border-slate-200",
  refunded: "text-rose-700 bg-rose-50 border-rose-200",
};

export function PaymentList({ role, title, subtitle }: PaymentListProps) {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await orderService.listPayments();
      setPayments(res.data || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load payments."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return payments;
    return payments.filter((payment) =>
      [
        payment.orderNumber,
        payment.orderId,
        payment.customerName,
        payment.customerEmail,
        payment.transactionId,
        payment.provider,
        payment.gateway,
        payment.status,
      ]
        .filter((value): value is string => typeof value === "string")
        .some((value) => value.toLowerCase().includes(term)),
    );
  }, [payments, search]);

  const links = role === "admin" ? adminLinks : managerLinks;

  return (
    <DashboardShell role={role} links={links} title={role === "admin" ? "Admin" : "Manager"}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">{title}</h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by customer, order, transaction ID or status..."
            className="mb-4 w-full rounded-xl border px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600"
          />

          {loading ? (
            <p className="text-sm text-slate-500">Loading payments...</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-slate-500">
              {payments.length === 0 ? "No payments found." : "No payments match your search."}
            </p>
          ) : (
            <div className="space-y-3">
              {filtered.map((payment) => {
                const status = payment.status || "pending";
                const tone = STATUS_TONES[status] || STATUS_TONES.pending;
                return (
                  <div key={payment._id} className="rounded-xl border p-4 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-900">
                          {payment.orderNumber || `Order ${String(payment.orderId || "").slice(-8)}`}
                        </p>
                        <p className="text-xs text-slate-500">
                          {payment.customerName || "Customer"}
                          {payment.customerEmail ? ` (${payment.customerEmail})` : ""}
                        </p>
                        <p className="text-xs text-slate-500">
                          Txn: {payment.transactionId || payment._id}
                        </p>
                        <p className="text-xs text-slate-500">
                          {payment.gateway || payment.provider || "Payment"} ·{" "}
                          {formatDate(payment.paymentDate || payment.createdAt)}
                        </p>
                        {payment.failureReason && (
                          <p className="text-xs text-rose-600">
                            Reason: {payment.failureReason}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-slate-900">
                          {formatPrice(payment.amount ?? 0)}
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${tone}`}
                        >
                          {status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
