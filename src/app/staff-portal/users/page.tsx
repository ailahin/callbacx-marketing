"use client";

import * as React from "react";
import {
  listStaffUsers,
  createStaffUser,
  deleteStaffUser,
} from "./action";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Plus, User, Shield, Trash2, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = [
  { value: "platform_admin", label: "Platform Administrator", color: "error" as const },
  { value: "moderator", label: "Moderator", color: "secondary" as const },
  { value: "staff", label: "Staff", color: "default" as const },
];

export default function StaffUsersPage() {
  const [users, setUsers] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  const [formData, setFormData] = React.useState({
    email: "",
    password: "",
    fullName: "",
    roleSlug: "staff",
  });

  React.useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const result = await listStaffUsers();
      if (result.error) {
        setError(result.error);
        setUsers([]);
      } else {
        setUsers(result.users);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setCreating(true);

    try {
      const result = await createStaffUser({
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        roleSlug: formData.roleSlug,
      });

      if (result.error) {
        setFormError(result.error);
      } else {
        setFormData({ email: "", password: "", fullName: "", roleSlug: "staff" });
        await loadUsers();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create user.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(userId: string) {
    if (!window.confirm("Delete this user? This cannot be undone.")) return;
    setDeleting(userId);

    try {
      const result = await deleteStaffUser(userId);
      if (result.error) {
        setError(result.error);
      } else {
        await loadUsers();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    } finally {
      setDeleting(null);
    }
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const roleOption = ROLE_OPTIONS.find((r) => r.value === formData.roleSlug);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
          </svg>
          <span>Loading users…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {error}
        <Button
          variant="outline"
          size="sm"
          onClick={loadUsers}
          className="mt-3"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary">Staff Users</h1>
          <p className="text-text-secondary text-sm">
            Manage platform staff accounts and roles.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <a href="/staff-portal/login" className="flex items-center gap-2">
            <User className="h-4 w-4" /> Sign out
          </a>
        </Button>
      </div>

      {formError && (
        <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
          <p className="font-semibold mb-1">Create failed</p>
          <p className="text-xs">{formError}</p>
        </div>
      )}

      {/* Create User Form */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
        <h2 className="text-sm font-semibold text-text-primary mb-4">
          Create New Staff User
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div className="col-span-1 sm:col-span-2 lg:col-span-1 space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              placeholder="admin@example.com"
              className="bg-input"
            />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-1 space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={formData.password}
              onChange={handleInputChange}
              placeholder="••••••••"
              className="bg-input"
            />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-1 space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">
              Full Name
            </label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              value={formData.fullName}
              onChange={handleInputChange}
              placeholder="Jane Doe"
              className="bg-input"
            />
          </div>
          <div className="col-span-1 sm:col-span-2 lg:col-span-1 space-y-2">
            <label className="text-xs font-medium text-text-secondary uppercase tracking-wider block">
              Role
            </label>
            <select
              id="roleSlug"
              name="roleSlug"
              required
              value={formData.roleSlug}
              onChange={handleInputChange}
              className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-full sm:col-span-1 lg:col-span-1 flex items-end">
            <Button
              type="submit"
              disabled={creating}
              className="w-full"
            >
              {creating ? "Creating…" : (<> <Plus className="h-4 w-4 mr-2" /> Create User </>)}
            </Button>
          </div>
        </form>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30">
                <th className="px-4 py-3 font-medium text-text-secondary">Email</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Full Name</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Role</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Created</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const role =
                  user.profile_user_roles?.[0]?.user_roles?.slug ?? "—";
                const roleLabel =
                  user.profile_user_roles?.[0]?.user_roles?.name ?? "—";
                const roleOpt = ROLE_OPTIONS.find((r) => r.value === role);
                return (
                  <tr
                    key={user.id}
                    className="border-b border-border-subtle dark:border-neutral-800 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30"
                  >
                    <td className="px-4 py-3 text-text-primary">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-text-tertiary" />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-text-primary">
                      {user.full_name}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={roleOpt?.color ?? "secondary"}>
                        {roleLabel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-text-tertiary">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(user.id)}
                        disabled={deleting === user.id}
                        className="text-error-600 dark:text-error-400"
                      >
                        {deleting === user.id ? "Deleting…" : (<> <Trash2 className="h-4 w-4 mr-1" /> Delete </>)}
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-text-tertiary">
                    No staff users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
