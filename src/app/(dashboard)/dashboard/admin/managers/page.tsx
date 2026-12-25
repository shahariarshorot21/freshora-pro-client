"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell, adminLinks } from "@/components/dashboard/dashboard-shell";
import { api } from "@/lib/api";
import type { ApiResponse, User } from "@/types";
import { formatDate, getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserRow = User & { _id?: string; id?: string; isActive?: boolean; createdAt?: string };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "customer" | "store_manager" | "admin">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get<ApiResponse<UserRow[]>>("/auth/users");
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not load users."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const role = (u.role || "").toLowerCase();
      if (roleFilter !== "all" && role !== roleFilter) return false;
      if (!q) return true;
      return [u.name, u.email, u.phone, u.role].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [users, search, roleFilter]);

  const toggleActive = async (user: UserRow) => {
    const id = user._id || user.id;
    if (!id) return;
    try {
      setBusyId(id);
      await api.patch(`/auth/users/${id}`, { isActive: !user.isActive });
      toast.success(user.isActive ? "User blocked." : "User unblocked.");
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update user."));
    } finally {
      setBusyId(null);
    }
  };

  const createManager = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      await api.post("/auth/managers", form);
      toast.success("Store manager created.");
      setForm({ name: "", email: "", phone: "", password: "" });
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not create store manager."));
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardShell role="admin" links={adminLinks} title="Admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Manage Users</h1>
            <p className="mt-1 text-sm text-slate-500">View customers and store managers, and block or unblock accounts.</p>
          </div>
          <Button variant="outline" onClick={load} disabled={loading}>Refresh</Button>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <h2 className="font-semibold text-slate-900">Create Store Manager</h2>
          <form onSubmit={createManager} className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input placeholder="Temporary password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
            <Button type="submit" disabled={creating} className="bg-[#16a34a] hover:bg-[#15803d]">{creating ? "Creating..." : "Create Manager"}</Button>
          </form>
          <p className="mt-2 text-xs text-slate-500">Admin accounts cannot be created from the public UI.</p>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Input placeholder="Search by name, email, phone..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)} className="rounded-lg border px-3 py-2 text-sm">
              <option value="all">All roles</option>
              <option value="customer">Customers</option>
              <option value="store_manager">Store managers</option>
              <option value="admin">Admins</option>
            </select>
            <p className="text-sm text-slate-500">{filtered.length} user(s)</p>
          </div>

          <div className="mt-4 overflow-x-auto">
            {loading ? (
              <p className="text-sm text-slate-500">Loading users...</p>
            ) : filtered.length === 0 ? (
              <p className="text-sm text-slate-500">No users found.</p>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-slate-500">
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">Email</th>
                    <th className="py-2 pr-4 font-medium">Role</th>
                    <th className="py-2 pr-4 font-medium">Status</th>
                    <th className="py-2 pr-4 font-medium">Joined</th>
                    <th className="py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => {
                    const id = user._id || user.id || "";
                    const isAdmin = user.role === "admin";
                    return (
                      <tr key={id || user.email} className="border-b last:border-0">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-slate-900">{user.name}</p>
                          {user.phone && <p className="text-xs text-slate-500">{user.phone}</p>}
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{user.email}</td>
                        <td className="py-3 pr-4 capitalize text-slate-700">{String(user.role).replace("_", " ")}</td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive === false ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                            {user.isActive === false ? "Blocked" : "Active"}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-slate-500">{user.createdAt ? formatDate(user.createdAt) : "—"}</td>
                        <td className="py-3">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyId === id || isAdmin}
                            onClick={() => toggleActive(user)}
                          >
                            {busyId === id ? "Saving..." : user.isActive === false ? "Unblock" : "Block"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
