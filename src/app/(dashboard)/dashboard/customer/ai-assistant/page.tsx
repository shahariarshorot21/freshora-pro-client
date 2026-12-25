"use client";

import {
  DashboardShell,
  customerLinks,
} from "@/components/dashboard/dashboard-shell";
import { GroceryAssistantPanel } from "@/components/ai/grocery-assistant-panel";

export default function CustomerAiAssistantPage() {
  return (
    <DashboardShell role="customer" links={customerLinks} title="Customer">
      <div className="mx-auto max-w-4xl space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          FresHora AI Assistant
        </h1>
        <GroceryAssistantPanel compact />
      </div>
    </DashboardShell>
  );
}