import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.argv[2] || "admin@callbacx.com";
const password = process.argv[3] || "ChangeMe123!";

const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

const { data: created, error: createErr } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: "Platform Administrator", role: "platform_admin" },
});
if (createErr) { console.error("create user:", createErr.message); process.exit(1); }

const userId = created.user.id;
const { data: role } = await admin.from("user_roles").select("id").eq("slug", "platform_admin").single();
if (!role) { console.error("platform_admin role not found"); process.exit(1); }

await admin.from("profiles").upsert({ id: userId, auth_user_id: userId, full_name: "Platform Administrator", is_public: false }, { onConflict: "id" });
await admin.from("profile_user_roles").insert({ profile_id: userId, role_id: role.id, assigned_by: "2a0768b2-8aad-402b-aa13-d4491ad7c3ae" });

console.log("Admin created:", email, userId);
console.log("Login at /staff-portal/login");
