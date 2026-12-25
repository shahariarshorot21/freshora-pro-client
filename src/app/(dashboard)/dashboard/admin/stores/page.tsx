"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell, adminLinks } from "@/components/dashboard/dashboard-shell";
import { api } from "@/lib/api";
import type { ApiResponse, Store } from "@/types";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type StoreRow = Store & { isApproved?: boolean; isActive?: boolean; managerId?: string | { _id?: string; name?: string; email?: string } };

export default function AdminStoresPage() {
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get<ApiResponse<StoreRow[]>>("/stores");
      setStores(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load stores."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const toggleStore = async (store: StoreRow) => {
    try {
      setBusyId(store._id);
      await api.patch(`/stores/${store._id}/activation`, { isActive: !store.isActive });
      toast.success(store.isActive ? "Store blocked." : "Store unblocked.");
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update store."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardShell role="admin" links={adminLinks} title="Admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Stores</h1>
            <p className="mt-1 text-sm text-slate-500">View registered stores and block or unblock store access.</p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>Refresh</Button>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          {loading ? (
            <p className="text-sm text-slate-500">Loading stores...</p>
          ) : stores.length === 0 ? (
            <p className="text-sm text-slate-500">No stores found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-4 font-medium">Store</th>
                    <th className="py-2 pr-4 font-medium">Manager</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map((store) => {
                    const manager = typeof store.managerId === "object" && store.managerId ? store.managerId : null;
                    return (
                      <tr key={store._id} className="border-b last:border-0">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-slate-900">{store.name}</p>
                          <p className="text-xs text-slate-500">{store.slug}</p>
                        </td>
                        <td className="py-3 pr-4 text-slate-700">
                          {manager ? (
                            <div>
                              <p>{manager.name || "Manager"}</p>
                              <p className="text-xs text-slate-500">{manager.email}</p>
                            </div>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${store.isActive === false ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                            {store.isActive === false ? "Blocked" : "Active"}
                          </span>
                        </td>
                        <td className="py-3">
                          <Button type="button" variant="outline" size="sm" disabled={busyId === store._id} onClick={() => toggleStore(store)}>
                            {busyId === store._id ? "Saving..." : store.isActive === false ? "Unblock" : "Block"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
