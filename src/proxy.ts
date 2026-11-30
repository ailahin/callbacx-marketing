import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// ---------------------------------------------------------------------------
// Route Protection Proxy (Next.js 16 middleware convention)
// ---------------------------------------------------------------------------
// Gates the admin portal and the influencer-enquiries API behind a real
// Supabase session with a `platform_admin` (or staff/moderator) role.
// Public marketing routes are never touched.

const PUBLIC_API_PREFIXES = ["/api/influencer-enquiries"];

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only /staff-portal/* and the enquiries API are protected here.
  const isAdminRoute = pathname.startsWith("/staff-portal");
  const isProtectedApi = PUBLIC_API_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (!isAdminRoute && !isProtectedApi) {
    return NextResponse.next();
  }

  // /staff-portal/login is public — anyone can reach the sign-in form.
  if (pathname === "/staff-portal/login" || pathname === "/staff-portal/login/") {
    return NextResponse.next();
  }

  // If Supabase is not configured, fail closed for admin (no silent open).
  if (!isSupabaseConfigured()) {
    if (isProtectedApi) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }
    const loginUrl = new URL("/", request.url);
    return NextResponse.redirect(loginUrl);
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request: { headers: request.headers },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    if (isProtectedApi) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const loginUrl = new URL("/", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Role check: platform_admin / moderator / staff may access admin.
  const { data: userRoles } = await supabase
    .from("profile_user_roles")
    .select("role:user_roles ( slug )")
    .eq("profile_id", session.user.id);

  const roleSlugs: string[] = (userRoles ?? [])
    .map((ur) => {
      const role = (ur as { role?: { slug?: string } | { slug?: string }[] | null })
        .role;
      const first = Array.isArray(role) ? role[0] : role;
      return first?.slug;
    })
    .filter((slug): slug is string => Boolean(slug));

  const isStaff =
    roleSlugs.includes("platform_admin") ||
    roleSlugs.includes("moderator") ||
    roleSlugs.includes("support");

  if (!isStaff) {
    if (isProtectedApi) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    const homeUrl = new URL("/", request.url);
    return NextResponse.redirect(homeUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/staff-portal/:path*",
    "/api/influencer-enquiries/:path*",
  ],
};