// 6. Archivo: middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    console.log("token:");
    console.log(token);

    // If no token, redirect to login (handled by withAuth)
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    // Check if user has organization
    const hasOrganization = token.organizationId;
    console.log("hasOrganization:");
    console.log(hasOrganization);

    // If no organization and trying to access protected routes, redirect to onboarding
    if (!hasOrganization && !path.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    // If has organization and trying to access onboarding, redirect to dashboard
    if (hasOrganization && path.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Module permission checks - using a map for better maintainability
    // const modulePermissions = {
    //   "/": "org_admin",
    //   "/inventario": "inventario",
    //   "/facturacion": "facturacion",
    //   "/cartera": "cartera",
    //   // Add more module permissions here as needed
    // };

    // // Check module permissions
    // for (const [route, permission] of Object.entries(modulePermissions)) {
    //   if (path.startsWith(route) && !token.roles?.includes(permission)) {
    //     return NextResponse.redirect(new URL("/unauthorized", req.url));
    //   }
    // }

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
    "/((?!auth|api|_next|favicon.ico|sitemap.xml).*)",
  ],
};
