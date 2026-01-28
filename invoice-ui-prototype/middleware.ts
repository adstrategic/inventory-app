// 6. Archivo: middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { Role } from "@/lib/config/role-permissions";
import { hasPathAccess, hasAnyRole } from "@/lib/config/role-permissions";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // If no token, redirect to login (handled by withAuth)
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    // Check if user has organization
    const hasOrganization = token.organizationId;

    // If no organization and trying to access protected routes, redirect to onboarding
    if (!hasOrganization && !path.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    // If has organization and trying to access onboarding, redirect to dashboard
    if (hasOrganization && path.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Skip role checks for public routes
    const publicRoutes = [
      "/auth",
      "/api",
      "/_next",
      "/unauthorized",
      "/onboarding",
    ];
    if (publicRoutes.some((route) => path.startsWith(route))) {
      return NextResponse.next();
    }

    // Get user roles from token
    const userRoles = (token.roles || []) as string[];

    // If user has org_admin or admin role, allow access to all routes
    if (hasAnyRole(userRoles, ["org_admin", "admin"])) {
      return NextResponse.next();
    }

    // Allow all authenticated users to access the home page (/)
    // The home page will show filtered content based on their role
    if (path === "/" || path === "") {
      return NextResponse.next();
    }

    // Check path access for warehouse_manager
    // If user has warehouse_manager role, check if they can access this path
    if (userRoles.includes("warehouse_manager")) {
      // Check if path is accessible for warehouse_manager
      const canAccess = userRoles.some((role) =>
        hasPathAccess(role as Role, path)
      );

      if (!canAccess) {
        // Redirect to unauthorized page
        return NextResponse.redirect(new URL("/unauthorized", req.url));
      }
    } else {
      // User has no recognized role, redirect to unauthorized
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Protect all routes except auth routes
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - /auth/* (authentication routes)
     * - /_next/* (Next.js internals)
     * - /favicon.ico, /sitemap.xml (static files)
     */
    "/((?!auth|api|static|.*\\..*|_next|favicon.ico|sitemap.xml).*)",
  ],
};
