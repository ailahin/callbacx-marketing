"use server";

import { createServerSupabaseClient } from "@/lib/supabase/client";
import { createAdminClient } from "@/lib/supabase/client";
import { z } from "zod";

const changePasswordSchema = z.object({
  current_password: z.string().min(1, "Current password is required"),
  new_password: z.string().min(8, "New password must be at least 8 characters"),
  confirm_password: z.string().min(1, "Please confirm your new password"),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

/**
 * Change the current user's password
 */
export async function changePassword(formData: FormData): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = changePasswordSchema.safeParse({
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
    confirm_password: formData.get("confirm_password"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0].message };
  }

  const supabase = await createServerSupabaseClient();

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { success: false, error: "Not authenticated." };
  }

  // Verify current password by attempting to sign in
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: session.user.email!,
    password: parsed.data.current_password,
  });

  if (verifyError) {
    return { success: false, error: "Current password is incorrect." };
  }

  // Update password
  const { error: updateError } = await supabase.auth.updateUser({
    password: parsed.data.new_password,
  });

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  // Revoke all sessions (they'll be invalidated by Supabase anyway)
  await supabase
    .from("user_sessions")
    .delete()
    .eq("user_id", session.user.id);

  return { success: true, error: null };
}

/**
 * Get all active sessions for the current user
 */
export async function getMySessions(): Promise<{
  sessions: Array<{
    id: string;
    device_fingerprint: string | null;
    user_agent: string | null;
    ip: string | null;
    country_code: string | null;
    city: string | null;
    is_current: boolean;
    last_active_at: string;
    expires_at: string;
    created_at: string;
  }>;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { sessions: [], error: sessionError?.message ?? "Not authenticated." };
  }

  const { data, error } = await supabase
    .from("user_sessions")
    .select(`
      id,
      device_fingerprint,
      user_agent,
      ip,
      country_code,
      city,
      is_current,
      last_active_at,
      expires_at,
      created_at
    `)
    .eq("user_id", session.user.id)
    .gt("expires_at", new Date().toISOString())
    .order("last_active_at", { ascending: false });

  if (error) {
    return { sessions: [], error: error.message };
  }

  return { sessions: data ?? [], error: null };
}

/**
 * Revoke a specific session by ID
 */
export async function revokeSession(sessionId: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { success: false, error: "Not authenticated." };
  }

  // Verify the session belongs to the current user
  const { data: targetSession, error: fetchError } = await supabase
    .from("user_sessions")
    .select("user_id")
    .eq("id", sessionId)
    .single();

  if (fetchError || !targetSession) {
    return { success: false, error: "Session not found." };
  }

  if (targetSession.user_id !== session.user.id) {
    return { success: false, error: "Unauthorized." };
  }

  // Delete the session
  const { error } = await supabase
    .from("user_sessions")
    .delete()
    .eq("id", sessionId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}

/**
 * Revoke all sessions except the current one
 */
export async function revokeAllOtherSessions(currentSessionId: string): Promise<{
  success: boolean;
  error: string | null;
  revokedCount: number;
}> {
  const supabase = await createServerSupabaseClient();

  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { success: false, error: "Not authenticated.", revokedCount: 0 };
  }

  // Verify the current session belongs to the user
  const { data: currentSession, error: fetchError } = await supabase
    .from("user_sessions")
    .select("user_id")
    .eq("id", currentSessionId)
    .single();

  if (fetchError || !currentSession) {
    return { success: false, error: "Current session not found.", revokedCount: 0 };
  }

  if (currentSession.user_id !== session.user.id) {
    return { success: false, error: "Unauthorized.", revokedCount: 0 };
  }

  // Delete all other sessions for this user
  const { count, error } = await supabase
    .from("user_sessions")
    .delete({ count: "exact" })
    .eq("user_id", session.user.id)
    .neq("id", currentSessionId)
    .gt("expires_at", new Date().toISOString());

  if (error) {
    return { success: false, error: error.message, revokedCount: 0 };
  }

  return { success: true, error: null, revokedCount: count ?? 0 };
}

/**
 * Admin: Get all sessions for a user
 */
export async function getUserSessionsAdmin(userId: string): Promise<{
  sessions: Array<{
    id: string;
    user_id: string;
    device_fingerprint: string | null;
    user_agent: string | null;
    ip: string | null;
    country_code: string | null;
    city: string | null;
    is_current: boolean;
    last_active_at: string;
    expires_at: string;
    created_at: string;
  }>;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  // Verify admin
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
    return { sessions: [], error: "Not authenticated." };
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

  if (!roleSlugs.includes("platform_admin") && !roleSlugs.includes("moderator") && !roleSlugs.includes("staff")) {
    return { sessions: [], error: "Insufficient permissions." };
  }

  const { data, error } = await supabase
    .from("user_sessions")
    .select(`
      id,
      user_id,
      device_fingerprint,
      user_agent,
      ip,
      country_code,
      city,
      is_current,
      last_active_at,
      expires_at,
      created_at
    `)
    .eq("user_id", userId)
    .gt("expires_at", new Date().toISOString())
    .order("last_active_at", { ascending: false });

  if (error) {
    return { sessions: [], error: error.message };
  }

  return { sessions: data ?? [], error: null };
}

/**
 * Admin: Revoke any session
 */
export async function revokeSessionAdmin(sessionId: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();

  // Verify admin
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError || !session) {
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

  if (!roleSlugs.includes("platform_admin") && !roleSlugs.includes("moderator") && !roleSlugs.includes("staff")) {
    return { success: false, error: "Insufficient permissions." };
  }

  const { error } = await supabase
    .from("user_sessions")
    .delete()
    .eq("id", sessionId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}