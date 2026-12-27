"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Clock, Loader2, RotateCcw } from "lucide-react";

import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

type CallbackState = "loading" | "pending" | "success" | "failed" | "cancelled" | "error";

type CallbackResponse = {
  message?: string;
  data?: {
    orderNumber?: string;
    paymentStatus?: string;
  };
};

function PaymentCallbackInner() {
  const params = useParams<{ status: string }>();
  const searchParams = useSearchParams();
  const status = params?.status || "success";
  const queryString = searchParams.toString();
  const [state, setState] = useState<CallbackState>("loading");
  const [message, setMessage] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [attempt, setAttempt] = useState(0);

  const verify = useCallback(() => {
    if (!["success", "fail", "cancel"].includes(status)) {
      setState("error");
      setMessage("Unknown payment callback status.");
      return;
    }

    const path = `/payments/${status}${queryString ? `?${queryString}` : ""}`;
    let active = true;
    setState("loading");
    setMessage("");

    api
      .get<CallbackResponse>(path, { auth: false })
      .then((res) => {
        if (!active) return;
        if (res?.data?.orderNumber) setOrderNumber(res.data.orderNumber);

        // Never infer payment success from the URL alone; trust only the verified backend status.
        const paymentStatus = res?.data?.paymentStatus;
        if (paymentStatus === "paid") {
          setState("success");
          setMessage(res?.message || "Payment confirmed.");
        } else if (paymentStatus === "failed") {
          setState("failed");
          setMessage(res?.message || "Payment was not completed.");
        } else if (paymentStatus === "cancelled" || paymentStatus === "refunded") {
          setState("cancelled");
          setMessage(res?.message || "Payment was cancelled.");
        } else if (paymentStatus === "pending") {
          setState("pending");
          setMessage("Payment is still being verified. Please check your order status shortly.");
        } else {
          setState("error");
          setMessage("We could not verify the payment status for this order.");
        }
      })
      .catch((err) => {
        if (!active) return;
        setState("error");
        setMessage(getErrorMessage(err, "We could not verify this payment."));
      });
    return () => {
      active = false;
    };
  }, [status, queryString]);

  useEffect(() => verify(), [verify, attempt]);

  const icon =
    state === "loading" || state === "pending" ? (
      <Loader2 className="h-10 w-10 animate-spin text-emerald-700" />
    ) : state === "success" ? (
      <CheckCircle2 className="h-10 w-10 text-emerald-600" />
    ) : state === "cancelled" ? (
      <Clock className="h-10 w-10 text-amber-600" />
    ) : (
      <XCircle className="h-10 w-10 text-rose-600" />
    );

  const title =
    state === "loading"
      ? "Verifying your payment..."
      : state === "pending"
        ? "Payment pending verification"
        : state === "success"
          ? "Payment confirmed"
          : state === "cancelled"
            ? "Payment cancelled"
            : "Payment could not be completed";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8faf7] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
        <div className="flex justify-center">{icon}</div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{message || "Please check your order status."}</p>
        {orderNumber && (
          <p className="mt-2 text-xs font-medium text-slate-500">Order: {orderNumber}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {state === "error" && (
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803d]"
            >
              <RotateCcw className="h-4 w-4" />
              Retry verification
            </button>
          )}
          <Link
            href="/dashboard/customer/orders"
            className="rounded-full bg-[#16a34a] px-5 py-2 text-sm font-semibold text-white hover:bg-[#15803d]"
          >
            View My Orders
          </Link>
          <Link
            href="/shop"
            className="rounded-full border px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f8faf7] px-4">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        </main>
      }
    >
      <PaymentCallbackInner />
    </Suspense>
  );
}
