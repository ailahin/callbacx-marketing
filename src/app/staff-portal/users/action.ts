"use server";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/client";
import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";

// ---------------------------------------------------------------------------
// List all staff users with their roles
// ---------------------------------------------------------------------------

export async function listStaffUsers() {
  const supabase = createAdminClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select(`
      id,
      auth_user_id,
      full_name,
      email,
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

  return { users: profiles ?? [], error: null };
}

// ---------------------------------------------------------------------------
// Create a new staff user (admin only)
// ---------------------------------------------------------------------------

interface CreateUserInput {
  email: string;
  password: string;
  fullName: string;
  roleSlug: string;
}

export async function createStaffUser(input: CreateUserInput) {
  const supabase = await createServerSupabaseClient();

  // Verify the current user is a platform_admin
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { error: "Not authenticated." };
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
    return { error: "Only platform administrators can create users." };
  }

  const admin = createAdminClient();

  // Create the auth user
  const { data: authUser, error: authError } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.fullName, role: input.roleSlug },
  });

  if (authError || !authUser?.user) {
    return { error: authError?.message ?? "Failed to create user." };
  }

  // Look up the role id
  const { data: role } = await admin
    .from("user_roles")
    .select("id")
    .eq("slug", input.roleSlug)
    .single();

  if (!role) {
    return { error: `Role "${input.roleSlug}" not found.` };
  }

  // Create the profile
  const { error: profileError } = await admin.from("profiles").insert({
    id: authUser.user.id,
    auth_user_id: authUser.user.id,
    full_name: input.fullName,
    email: input.email,
    is_public: false,
  });

  if (profileError) {
    return { error: profileError.message };
  }

  // Assign the role
  const { error: roleError } = await admin.from("profile_user_roles").insert({
    profile_id: authUser.user.id,
    role_id: role.id,
    assigned_by: session.user.id,
  });

  if (roleError) {
    return { error: roleError.message };
  }

  revalidatePath("/staff-portal/users");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Delete a staff user (admin only)
// ---------------------------------------------------------------------------

export async function deleteStaffUser(userId: string) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return { error: "Not authenticated." };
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
    return { error: "Only platform administrators can delete users." };
  }

  const admin = createAdminClient();

  // Delete auth user (cascades to profiles/profile_user_roles via RLS/triggers)
  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/staff-portal/users");
  return { success: true };
}
