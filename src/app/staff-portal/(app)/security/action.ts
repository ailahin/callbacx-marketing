"use server";

import { createServerSupabaseClient } from "@/lib/supabase/client";

/**
 * Change the password for the currently signed-in user.
 * Uses the server client so the session cookie is respected.
 */
export async function changePassword(formData: FormData) {
  const currentPassword = String(formData.get("current_password") ?? "");
  const newPassword = String(formData.get("new_password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (!newPassword || newPassword.length < 8) {
    return { error: "New password must be at least 8 characters." };
  }
  if (newPassword !== confirmPassword) {
    return { error: "New password and confirmation do not match." };
  }

  const supabase = await createServerSupabaseClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return { error: "Not authenticated." };
  }

  // If a current password is provided, verify by re-authenticating
  if (currentPassword) {
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: session.user.email ?? "",
      password: currentPassword,
    });
    if (signInError) {
      return { error: "Current password is incorrect." };
    }
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return { error: error.message };
  }

  return { success: "Password updated successfully." };
}
