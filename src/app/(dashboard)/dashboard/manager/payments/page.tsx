"use client";

import { PaymentList } from "@/components/dashboard/payment-list";

export default function ManagerPaymentsPage() {
  return (
    <PaymentList
      role="store_manager"
      title="Payments"
      subtitle="Monitor payments for orders placed in your store."
    />
  );
}
