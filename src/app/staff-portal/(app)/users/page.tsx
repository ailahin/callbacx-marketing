"use client";

import * as React from "react";
import {
  listStaffUsers,
  createStaffUser,
  updateStaffUser,
  deleteStaffUser,
  resetUserPassword,
  getUserRoles,
  StaffUser,
  UserRole,
  CreateUserInput,
  UpdateUserInput,
} from "./action";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Plus, User, Shield, Trash2, Mail, Edit, Key, Eye, ChevronLeft, ChevronRight, X, MoreHorizontal, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = [
  { value: "platform_admin", label: "Platform Administrator", color: "error" as const, description: "Full platform access" },
  { value: "moderator", label: "Moderator", color: "secondary" as const, description: "Content moderation & support" },
  { value: "staff", label: "Staff", color: "default" as const, description: "Standard staff access" },
];

const ROLE_COLORS: Record<string, string> = {
  platform_admin: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
  moderator: "bg-secondary-100 text-secondary-700 dark:bg-secondary-900/20 dark:text-secondary-400",
  staff: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  brand_admin: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400",
  creator: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-400",
};

export default function StaffUsersPage() {
  const [users, setUsers] = React.useState<StaffUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const [updating, setUpdating] = React.useState<string | null>(null);
  const [resettingPassword, setResettingPassword] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [roles, setRoles] = React.useState<UserRole[]>([]);

  const [formData, setFormData] = React.useState<CreateUserInput>({
    email: "",
    password: "",
    fullName: "",
    roleSlug: "staff",
  });

  const [editData, setEditData] = React.useState<{
    userId: string | null;
    fullName: string;
    roleSlug: string;
    isPublic: boolean;
  }>({
    userId: null,
    fullName: "",
    roleSlug: "",
    isPublic: false,
  });

  const [resetPasswordData, setResetPasswordData] = React.useState<{
    userId: string | null;
    newPassword: string;
    confirmPassword: string;
  }>({
    userId: null,
    newPassword: "",
    confirmPassword: "",
  });

  React.useEffect(() => {
    loadUsers();
    loadRoles();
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

  async function loadRoles() {
    try {
      const result = await getUserRoles();
      if (!result.error) {
        setRoles(result.roles);
      }
    } catch (err) {
      // Silently fail role loading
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

  async function handleUpdate(userId: string) {
    setUpdating(userId);
    setFormError(null);

    try {
      const result = await updateStaffUser({
        userId,
        fullName: editData.fullName,
        roleSlug: editData.roleSlug,
        isPublic: editData.isPublic,
      });

      if (result.error) {
        setFormError(result.error);
      } else {
        closeEditModal();
        await loadUsers();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to update user.");
    } finally {
      setUpdating(null);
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

  async function handleResetPassword(userId: string) {
    if (resetPasswordData.newPassword !== resetPasswordData.confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }
    if (resetPasswordData.newPassword.length < 8) {
      setFormError("Password must be at least 8 characters");
      return;
    }

    setResettingPassword(userId);
    setFormError(null);

    try {
      const result = await resetUserPassword({
        userId,
        newPassword: resetPasswordData.newPassword,
      });

      if (result.error) {
        setFormError(result.error);
      } else {
        closeResetPasswordModal();
        await loadUsers();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to reset password.");
    } finally {
      setResettingPassword(null);
    }
  }

  function openEditModal(user: StaffUser) {
    const primaryRole = user.roles[0]?.slug ?? "staff";
    setEditData({
      userId: user.id,
      fullName: user.full_name ?? "",
      roleSlug: primaryRole,
      isPublic: user.is_public,
    });
    setFormError(null);
  }

  function closeEditModal() {
    setEditData({ userId: null, fullName: "", roleSlug: "", isPublic: false });
    setFormError(null);
  }

  function openResetPasswordModal(userId: string) {
    setResetPasswordData({ userId, newPassword: "", confirmPassword: "" });
    setFormError(null);
  }

  function closeResetPasswordModal() {
    setResetPasswordData({ userId: null, newPassword: "", confirmPassword: "" });
    setFormError(null);
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleResetPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setResetPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const roleOption = ROLE_OPTIONS.find((r) => r.value === formData.roleSlug);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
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
        <Button variant="outline" size="sm" onClick={loadUsers} className="mt-3">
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
      </div>

      {formError && (
        <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
          <p className="font-semibold mb-1">Operation failed</p>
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
                <th className="px-4 py-3 font-medium text-text-secondary">Roles</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Last Sign In</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Created</th>
                <th className="px-4 py-3 font-medium text-text-secondary">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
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
                    {user.full_name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {user.roles.map((role) => (
                        <Badge
                          key={role.slug}
                          variant="default"
                          className={cn(ROLE_COLORS[role.slug] ?? ROLE_COLORS.staff)}
                        >
                          {role.name}
                        </Badge>
                      ))}
                      {user.roles.length === 0 && (
                        <Badge variant="secondary">No roles</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-tertiary">
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleString()
                      : "Never"}
                  </td>
                  <td className="px-4 py-3 text-text-tertiary">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(user)}
                        disabled={updating === user.id}
                        className="text-brand-600 dark:text-brand-400"
                      >
                        {updating === user.id ? "Saving…" : (<> <Edit className="h-4 w-4 mr-1" /> Edit </>)}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openResetPasswordModal(user.id)}
                        disabled={resettingPassword === user.id}
                        className="text-warning-600 dark:text-warning-400"
                      >
                        {resettingPassword === user.id ? "Resetting…" : (<> <Key className="h-4 w-4 mr-1" /> Reset </>)}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(user.id)}
                        disabled={deleting === user.id}
                        className="text-error-600 dark:text-error-400"
                      >
                        {deleting === user.id ? "Deleting…" : (<> <Trash2 className="h-4 w-4 mr-1" /> Delete </>)}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-text-tertiary">
                    No staff users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit User Modal */}
      {editData.userId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={closeEditModal}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-xl dark:border-neutral-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Edit User</h2>
              <button onClick={closeEditModal} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleUpdate(editData.userId!); }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Full Name</label>
                <Input
                  name="fullName"
                  type="text"
                  required
                  value={editData.fullName}
                  onChange={handleEditChange}
                  placeholder="Jane Doe"
                  className="bg-input"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Role</label>
                <select
                  name="roleSlug"
                  required
                  value={editData.roleSlug}
                  onChange={handleEditChange}
                  className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                >
                  {roles.map((r) => (
                    <option key={r.slug} value={r.slug}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  name="isPublic"
                  checked={editData.isPublic}
                  onChange={handleEditChange}
                  className="h-4 w-4 rounded border-border-subtle text-brand-600 focus:ring-brand-500"
                />
                <label htmlFor="isPublic" className="text-sm text-text-secondary">
                  Public profile
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle">
                <Button type="button" variant="outline" onClick={closeEditModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updating}>
                  {updating ? "Saving…" : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetPasswordData.userId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={closeResetPasswordModal}>
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-xl dark:border-neutral-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Reset Password</h2>
              <button onClick={closeResetPasswordModal} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleResetPassword(resetPasswordData.userId!); }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">New Password</label>
                <Input
                  name="newPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={resetPasswordData.newPassword}
                  onChange={handleResetPasswordChange}
                  placeholder="••••••••"
                  className="bg-input"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Confirm Password</label>
                <Input
                  name="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={resetPasswordData.confirmPassword}
                  onChange={handleResetPasswordChange}
                  placeholder="••••••••"
                  className="bg-input"
                />
              </div>

              <p className="text-xs text-text-tertiary">
                Password must be at least 8 characters.
              </p>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle">
                <Button type="button" variant="outline" onClick={closeResetPasswordModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={resettingPassword}>
                  {resettingPassword ? "Resetting…" : "Reset Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}