"use server";

import { createServerSupabaseClient } from "@/lib/supabase/client";
import { createAdminClient } from "@/lib/supabase/client";
import { z } from "zod";

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(200),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface MyProfile {
  id: string;
  fullName: string | null;
  email: string | null;
  authUserId: string | null;
  isPublic: boolean;
  createdAt: string | null;
  lastSignInAt: string | null;
  roles: string[];
}

/**
 * Fetch the current admin's profile from session + profiles table.
 */
export async function getMyProfile(): Promise<{
  data: MyProfile | null;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { data: null, error: sessionError?.message ?? "Not authenticated." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(`
      id,
      auth_user_id,
      full_name,
      is_public,
      created_at,
      profile_user_roles (
        role:user_roles ( slug )
      )
    `)
    .eq("id", session.user.id)
    .single();

  if (profileError || !profile) {
    return { data: null, error: profileError?.message ?? "Profile not found." };
  }

  const roleSlugs: string[] = (profile.profile_user_roles ?? [])
    .map((ur: { role?: { slug?: string } | null } | null) => {
      const role = ur?.role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug: string | undefined): slug is string => Boolean(slug));

  // Get last sign in from auth admin
  const admin = createAdminClient();
  const { data: authUsers } = await admin.auth.admin.listUsers();
  const authUser = authUsers?.users?.find((u: { id: string }) => u.id === profile.auth_user_id);

  return {
    data: {
      id: profile.id,
      fullName: profile.full_name,
      email: session.user.email ?? null,
      authUserId: profile.auth_user_id,
      isPublic: profile.is_public,
      createdAt: profile.created_at,
      lastSignInAt: authUser?.last_sign_in_at ?? null,
      roles: roleSlugs,
    },
    error: null,
  };
}

/**
 * Update the current admin's full name.
 */
export async function updateMyProfile(input: UpdateProfileInput): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = updateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const supabase = await createServerSupabaseClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return { success: false, error: "Not authenticated." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", session.user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  // Update auth user metadata too
  await supabase.auth.updateUser({
    user_metadata: { full_name: parsed.data.fullName },
  });

  return { success: true, error: null };
}
