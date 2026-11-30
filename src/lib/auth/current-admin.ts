"use server";

import { createServerSupabaseClient } from "@/lib/supabase/client";

export interface CurrentAdmin {
  id: string;
  fullName: string | null;
  email: string | null;
  role: string | null;
  roles: string[];
}

/**
 * Resolve the currently signed-in admin from the session cookie.
 * Reuses the existing admin-verification pattern from users/action.ts:
 * session → profile_user_roles → user_roles slugs.
 */
export async function getCurrentAdmin(): Promise<{
  data: CurrentAdmin | null;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { data: null, error: sessionError?.message ?? "Not authenticated." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, auth_user_id")
    .eq("id", session.user.id)
    .single();

  if (profileError || !profile) {
    return { data: null, error: profileError?.message ?? "Profile not found." };
  }

  const { data: userRoles, error: rolesError } = await supabase
    .from("profile_user_roles")
    .select("role:user_roles ( slug )")
    .eq("profile_id", profile.id);

  if (rolesError) {
    return { data: null, error: rolesError.message };
  }

  const roleSlugs: string[] = (userRoles ?? [])
    .map((ur: { role?: { slug?: string } | null } | null) => {
      const role = ur?.role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug: string | undefined): slug is string => Boolean(slug));

  return {
    data: {
      id: profile.id,
      fullName: profile.full_name,
      email: session.user.email ?? null,
      role: roleSlugs[0] ?? null,
      roles: roleSlugs,
    },
    error: null,
  };
}
