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