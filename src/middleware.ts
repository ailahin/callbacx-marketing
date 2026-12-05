import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// ---------------------------------------------------------------------------
// Security headers
// ---------------------------------------------------------------------------

const securityHeaders = {
  // Prevent clickjacking
  "X-Frame-Options": "DENY",
  // Prevent MIME type sniffing
  "X-Content-Type-Options": "nosniff",
  // Enable XSS protection
  "X-XSS-Protection": "1; mode=block",
  // Referrer policy
  "Referrer-Policy": "strict-origin-when-cross-origin",
  // Permissions policy (feature policy)
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  // Content Security Policy
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://checkout.stripe.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://*.supabase.co https://api.stripe.com https://api.resend.com",
    "frame-src 'self' https://js.stripe.com https://hooks.stripe.com",
    "form-action 'self'",
    "base-uri 'self'",
    "object-src 'none'",
  ].join("; "),
};

// ---------------------------------------------------------------------------
// Protected routes that require authentication
// ---------------------------------------------------------------------------

const protectedRoutes = [
  "/staff-portal",
  "/staff-portal/campaigns",
  "/staff-portal/users",
  "/staff-portal/enquiries",
  "/staff-portal/audit-logs",
  "/staff-portal/reports",
  "/staff-portal/settings",
];

// Admin-only routes
const adminOnlyRoutes = [
  "/staff-portal/users",
  "/staff-portal/audit-logs",
  "/staff-portal/settings",
];

// Public routes (no auth required)
const publicRoutes = [
  "/staff-portal/login",
  "/staff-portal/forgot-password",
  "/staff-portal/reset-password",
];

function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isAdminOnlyRoute(pathname: string): boolean {
  return adminOnlyRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

// ---------------------------------------------------------------------------
// Session tracking helpers
// ---------------------------------------------------------------------------

async function hashToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getClientIP(request: NextRequest): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIP = request.headers.get("x-real-ip");
  if (realIP) return realIP;
  return null;
}

async function upsertSession(
  supabase: ReturnType<typeof createServerClient>,
  session: { user: { id: string } },
  request: NextRequest,
  sessionToken: string
): Promise<void> {
  const tokenHash = await hashToken(sessionToken);
  const ip = getClientIP(request);
  const userAgent = request.headers.get("user-agent") ?? null;
  const deviceFingerprint = request.headers.get("x-device-fingerprint") ?? null;

  // Get geo info from headers (if using a CDN like Cloudflare/Vercel)
  const country = request.headers.get("x-vercel-ip-country") ?? 
                  request.headers.get("x-forwarded-country") ?? 
                  request.headers.get("cf-ipcountry") ?? 
                  null;
  const city = request.headers.get("x-vercel-ip-city") ?? 
               request.headers.get("x-forwarded-city") ?? 
               null;

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

  // Mark all other sessions for this user as not current
  await supabase
    .from("user_sessions")
    .update({ is_current: false })
    .eq("user_id", session.user.id)
    .eq("is_current", true);

  // Upsert current session
  await supabase
    .from("user_sessions")
    .upsert({
      user_id: session.user.id,
      session_token_hash: tokenHash,
      device_fingerprint: deviceFingerprint,
      user_agent: userAgent,
      ip,
      country_code: country,
      city,
      is_current: true,
      last_active_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
    }, { onConflict: "session_token_hash" });
}

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Create Supabase client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Apply security headers to all responses
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Skip auth check for public routes
  if (isPublicRoute(pathname)) {
    return response;
  }

  // Check if route is protected
  if (!isProtectedRoute(pathname)) {
    return response;
  }

  // Get session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // Redirect to login if not authenticated
  if (!session) {
    const loginUrl = new URL("/staff-portal/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Track session activity
  const accessToken = request.cookies.get("sb-access-token")?.value ??
                      request.cookies.get("sb-refresh-token")?.value;
  if (accessToken) {
    // Fire-and-forget session tracking
    upsertSession(supabase, session, request, accessToken).catch(console.error);
  }

  // Check admin-only routes
  if (isAdminOnlyRoute(pathname)) {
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

    const isAdmin = roleSlugs.includes("platform_admin");

    if (!isAdmin) {
      // Redirect to dashboard with error
      const dashboardUrl = new URL("/staff-portal", request.url);
      dashboardUrl.searchParams.set("error", "insufficient_permissions");
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (handled separately)
     */
    "/((?!_next/static|_next/image|favicon.ico|public|api).*)",
  ],
};