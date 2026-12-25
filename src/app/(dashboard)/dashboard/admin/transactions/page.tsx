"use client";

import { PaymentList } from "@/components/dashboard/payment-list";

export default function AdminTransactionsPage() {
  return (
    <PaymentList
      role="admin"
      title="Manage Transactions"
      subtitle="Monitor verified customer payments across all stores."
    />
  );
}
