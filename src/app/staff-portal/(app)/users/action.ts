"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/client";
import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const roleSlugSchema = z.enum(["platform_admin", "moderator", "staff", "brand_admin", "creator"]);

const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().trim().min(1, "Full name is required"),
  roleSlug: roleSlugSchema,
});

const updateUserSchema = z.object({
  userId: z.string().uuid(),
  fullName: z.string().trim().min(1, "Full name is required").optional(),
  roleSlug: roleSlugSchema.optional(),
  isPublic: z.boolean().optional(),
});

const resetPasswordSchema = z.object({
  userId: z.string().uuid(),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export interface StaffUser {
  id: string;
  auth_user_id: string;
  full_name: string | null;
  email: string;
  is_public: boolean;
  created_at: string;
  roles: Array<{ slug: string; name: string }>;
  last_sign_in_at: string | null;
}

export interface UserRole {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

// ---------------------------------------------------------------------------
// List all staff users with their roles
// ---------------------------------------------------------------------------

export async function listStaffUsers(): Promise<{
  users: StaffUser[];
  error: string | null;
}> {
  const supabase = createAdminClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select(`
      id,
      auth_user_id,
      full_name,
      is_public,
      created_at,
      profile_user_roles (
        role_id,
        user_roles ( slug, name )
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return { users: [], error: error.message };
  }

  // Get last sign in times from auth
  const { data: authUsers } = await supabase.auth.admin.listUsers();

  const users: StaffUser[] = (profiles ?? []).map((p: any) => {
    const authUser = authUsers?.users?.find((u: any) => u.id === p.auth_user_id);
    return {
      id: p.id,
      auth_user_id: p.auth_user_id,
      full_name: p.full_name,
      email: authUser?.email ?? null,
      is_public: p.is_public,
      created_at: p.created_at,
      roles: p.profile_user_roles?.map((r: any) => r.user_roles).filter(Boolean) ?? [],
      last_sign_in_at: authUser?.last_sign_in_at ?? null,
    };
  });

  return { users, error: null };
}

// ---------------------------------------------------------------------------
// Get available roles
// ---------------------------------------------------------------------------

export async function getUserRoles(): Promise<{
  roles: UserRole[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("user_roles")
    .select("id, slug, name, description")
    .order("slug");

  if (error) {
    return { roles: [], error: error.message };
  }

  return { roles: data ?? [], error: null };
}

// ---------------------------------------------------------------------------
// Create a new staff user (admin only)
// ---------------------------------------------------------------------------

export async function createStaffUser(input: CreateUserInput): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const supabase = await createServerSupabaseClient();

  // Verify the current user is a platform_admin
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { success: false, error: "Not authenticated." };
  }

  const { data: userRoles } = await supabase
    .from("profile_user_roles")
    .select("role:user_roles ( slug )")
    .eq("profile_id", session.user.id);

  const roleSlugs: string[] = (userRoles ?? [])
    .map((ur: any) => {
      const role = ur?.role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug: string | undefined): slug is string => Boolean(slug));

  if (!roleSlugs.includes("platform_admin")) {
    return { success: false, error: "Only platform administrators can create users." };
  }

  const admin = createAdminClient();

  // Create the auth user
  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName, role: parsed.data.roleSlug },
  });

  if (authError || !authUser?.user) {
    return { success: false, error: authError?.message ?? "Failed to create user." };
  }

  // Look up the role id
  const { data: role } = await admin
    .from("user_roles")
    .select("id")
    .eq("slug", parsed.data.roleSlug)
    .single();

  if (!role) {
    return { success: false, error: `Role "${parsed.data.roleSlug}" not found.` };
  }

  // Create the profile
  const { error: profileError } = await admin.from("profiles").insert({
    id: authUser.user.id,
    auth_user_id: authUser.user.id,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    is_public: false,
  });

  if (profileError) {
    return { success: false, error: profileError.message };
  }

  // Assign the role
  const { error: roleError } = await admin.from("profile_user_roles").insert({
    profile_id: authUser.user.id,
    role_id: role.id,
    assigned_by: session.user.id,
  });

  if (roleError) {
    return { success: false, error: roleError.message };
  }

  revalidatePath("/staff-portal/users");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Update a staff user (admin only)
// ---------------------------------------------------------------------------

export async function updateStaffUser(input: UpdateUserInput): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = updateUserSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const supabase = await createServerSupabaseClient();

  // Verify the current user is a platform_admin
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { success: false, error: "Not authenticated." };
  }

  const { data: userRoles } = await supabase
    .from("profile_user_roles")
    .select("role:user_roles ( slug )")
    .eq("profile_id", session.user.id);

  const roleSlugs: string[] = (userRoles ?? [])
    .map((ur: any) => {
      const role = ur?.role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug: string | undefined): slug is string => Boolean(slug));

  if (!roleSlugs.includes("platform_admin")) {
    return { success: false, error: "Only platform administrators can update users." };
  }

  const admin = createAdminClient();
  const { userId, ...updates } = parsed.data;

  // Update profile if needed
  if (updates.fullName !== undefined || updates.isPublic !== undefined) {
    const profileUpdates: any = {};
    if (updates.fullName !== undefined) profileUpdates.full_name = updates.fullName;
    if (updates.isPublic !== undefined) profileUpdates.is_public = updates.isPublic;

    const { error: profileError } = await admin
      .from("profiles")
      .update(profileUpdates)
      .eq("id", userId);

    if (profileError) {
      return { success: false, error: profileError.message };
    }
  }

  // Update role if needed
  if (updates.roleSlug !== undefined) {
    // Get new role id
    const { data: role } = await admin
      .from("user_roles")
      .select("id")
      .eq("slug", updates.roleSlug)
      .single();

    if (!role) {
      return { success: false, error: `Role "${updates.roleSlug}" not found.` };
    }

    // Remove existing roles
    const { error: removeError } = await admin
      .from("profile_user_roles")
      .delete()
      .eq("profile_id", userId);

    if (removeError) {
      return { success: false, error: removeError.message };
    }

    // Assign new role
    const { error: roleError } = await admin.from("profile_user_roles").insert({
      profile_id: userId,
      role_id: role.id,
      assigned_by: session.user.id,
    });

    if (roleError) {
      return { success: false, error: roleError.message };
    }

    // Update auth user metadata
    await admin.auth.admin.updateUserById(userId, {
      user_metadata: { role: updates.roleSlug },
    });
  }

  revalidatePath("/staff-portal/users");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Reset user password (admin only)
// ---------------------------------------------------------------------------

export async function resetUserPassword(input: ResetPasswordInput): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const supabase = await createServerSupabaseClient();

  // Verify the current user is a platform_admin
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { success: false, error: "Not authenticated." };
  }

  const { data: userRoles } = await supabase
    .from("profile_user_roles")
    .select("role:user_roles ( slug )")
    .eq("profile_id", session.user.id);

  const roleSlugs: string[] = (userRoles ?? [])
    .map((ur: any) => {
      const role = ur?.role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug: string | undefined): slug is string => Boolean(slug));

  if (!roleSlugs.includes("platform_admin")) {
    return { success: false, error: "Only platform administrators can reset passwords." };
  }

  const admin = createAdminClient();

  const { error } = await admin.auth.admin.updateUserById(parsed.data.userId, {
    password: parsed.data.newPassword,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Delete a staff user (admin only)
// ---------------------------------------------------------------------------

export async function deleteStaffUser(userId: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { success: false, error: "Not authenticated." };
  }

  const { data: userRoles } = await supabase
    .from("profile_user_roles")
    .select("role:user_roles ( slug )")
    .eq("profile_id", session.user.id);

  const roleSlugs: string[] = (userRoles ?? [])
    .map((ur: any) => {
      const role = ur?.role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug: string | undefined): slug is string => Boolean(slug));

  if (!roleSlugs.includes("platform_admin")) {
    return { success: false, error: "Only platform administrators can delete users." };
  }

  const admin = createAdminClient();

  // Delete auth user (cascades to profiles/profile_user_roles via RLS/triggers)
  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/staff-portal/users");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Send password reset email (for forgot password flow)
// ---------------------------------------------------------------------------

export async function sendPasswordResetEmail(email: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/staff-portal/reset-password`,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}