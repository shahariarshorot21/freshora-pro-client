"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DashboardShell,
  managerLinks,
} from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ManagerProfilePage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAvatarUrl(user.avatar?.url || user.image || "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/auth/profile", {
        name: name.trim(),
        phone: phone.trim(),
        avatarUrl: avatarUrl.trim() || undefined,
      });
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      role="store_manager"
      links={managerLinks}
      title="Store Manager"
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            My Profile
          </h1>
          <p className="text-sm text-slate-500">
            Manage your FresHora store manager account details.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border bg-white p-6 shadow-2xs"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user?.email || ""} disabled />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Store Manager"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1700-000000"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="avatarUrl">Avatar URL (optional)</Label>
            <Input
              id="avatarUrl"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="bg-[#16a34a] hover:bg-[#15803d]"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>
    </DashboardShell>
  );
}