# 🔐 Authentication Flow Analysis: Next.js + NextAuth + React Query

## Overview

This document provides a comprehensive analysis of the authentication implementation in the invoice-ui-prototype application, including strengths, areas for improvement, and recommendations for optimization.

## Current Architecture

### Authentication Stack

- **NextAuth.js** with Keycloak provider
- **JWT-based sessions** (30-day max age)
- **Automatic token refresh** mechanism
- **React Query** for API state management
- **Middleware-based route protection**

### Key Components

#### 1. NextAuth Configuration

```typescript
// app/api/auth/[...nextauth]/route.ts
export const authOptions: NextAuthOptions = {
  providers: [
    KeycloakProvider({
      clientId: process.env.KEYCLOAK_CLIENT_ID!,
      clientSecret: process.env.KEYCLOAK_CLIENT_SECRET || "",
      issuer: process.env.KEYCLOAK_ISSUER!,
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 30, // 30 días
  },
  // ... callbacks and configuration
};
```

#### 2. Session Structure

```typescript
interface Session {
  accessToken?: string;
  idToken?: string;
  refreshToken?: string;
  error?: string;
  user: {
    id: string;
    email: string;
    name: string;
    organizationId?: any;
    modules?: string[];
    roles?: string[];
  };
}
```

#### 3. API Authentication Pattern

```typescript
// Consistent across all API modules
async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();
  if (!session?.accessToken) {
    throw new Error("No hay sesión activa");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
}
```

## ✅ Strengths

### 1. Solid Foundation

- **NextAuth.js** is the industry standard for Next.js authentication
- **Keycloak integration** provides enterprise-grade identity management
- **JWT strategy** is appropriate for the use case
- **TypeScript integration** with proper type declarations

### 2. Token Management

- Automatic token refresh mechanism
- Proper token expiration handling
- Secure token storage in JWT

### 3. Consistent API Integration

- Standardized authentication headers across all API modules
- Proper error handling for missing sessions
- Clean separation of concerns

### 4. Enterprise Features

- Organization-based access control
- Module-based permissions
- Role-based authorization
- Proper logout handling with Keycloak

## ⚠️ Areas for Improvement

### 1. Error Handling & User Experience

#### Current Issues:

- Silent failures when tokens expire
- No user feedback during token refresh
- Limited error recovery mechanisms

#### Recommended Solution:

```typescript
// Enhanced SessionGuard
export default function SessionGuard({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (session?.error === "RefreshAccessTokenError") {
      toast.error("Session expired. Please sign in again.");
      signIn("keycloak");
    }
  }, [session?.error]);

  if (status === "loading") {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}
```

### 2. Token Refresh Strategy

#### Current Issues:

- No retry mechanism for failed refresh attempts
- No user notification during refresh
- Potential race conditions with multiple API calls

#### Recommended Solution:

```typescript
async function refreshAccessToken(token: JWT) {
  try {
    const response = await fetch(
      `${process.env.KEYCLOAK_ISSUER}/protocol/openid-connect/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: token.refreshToken!,
          client_id: process.env.KEYCLOAK_CLIENT_ID!,
          client_secret: process.env.KEYCLOAK_CLIENT_SECRET!,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Refresh failed");
    }

    const refreshedTokens = await response.json();
    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      expiresAt: Date.now() + refreshedTokens.expires_in * 1000,
    };
  } catch (error) {
    console.error("Token refresh error:", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}
```

### 3. React Query Integration

#### Current Issues:

- No automatic retry on auth failures
- No query invalidation on token refresh
- Potential stale data after auth state changes

#### Recommended Solution:

```typescript
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        retry: (failureCount, error) => {
          // Don't retry on auth errors
          if (error?.message?.includes("No hay sesión activa")) {
            return false;
          }
          return failureCount < 3;
        },
        onError: (error) => {
          // Handle auth errors globally
          if (error?.message?.includes("No hay sesión activa")) {
            signIn("keycloak");
          }
        },
      },
    },
  });
}
```

### 4. Middleware Optimization

#### Current Issues:

- Commented out module permissions (security concern)
- No organization validation in middleware
- Potential performance issues with repeated token checks

#### Recommended Solution:

```typescript
export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Organization validation
    if (!token?.organizationId && !path.startsWith("/onboarding")) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    // Module permissions
    const modulePermissions = {
      "/inventario": "inventario",
      "/facturacion": "facturacion",
      "/cartera": "cartera",
    };

    for (const [route, permission] of Object.entries(modulePermissions)) {
      if (path.startsWith(route) && !token?.modules?.includes(permission)) {
        return NextResponse.redirect(new URL("/unauthorized", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        return !!token && !!token.organizationId;
      },
    },
  }
);
```

## 🚀 Advanced Improvements

### 1. Centralized Auth State Management

```typescript
// Custom hook for auth state
export function useAuth() {
  const { data: session, status } = useSession();
  const queryClient = useQueryClient();

  const isAuthenticated = status === "authenticated" && !!session?.accessToken;
  const hasOrganization = !!session?.user?.organizationId;
  const userModules = session?.user?.modules || [];
  const userRoles = session?.user?.roles || [];

  const hasModuleAccess = (module: string) => userModules.includes(module);
  const hasRole = (role: string) => userRoles.includes(role);

  return {
    session,
    isAuthenticated,
    hasOrganization,
    userModules,
    userRoles,
    hasModuleAccess,
    hasRole,
    isLoading: status === "loading",
  };
}
```

### 2. API Error Interceptor

```typescript
// Enhanced API client with auth error handling
export class ApiClient {
  private async makeRequest(url: string, options: RequestInit = {}) {
    const session = await getSession();

    if (!session?.accessToken) {
      throw new Error("No active session");
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (response.status === 401) {
      // Token expired, trigger refresh
      await signIn("keycloak");
      throw new Error("Session expired");
    }

    return response;
  }
}
```

### 3. Optimistic Updates with Auth

```typescript
// Enhanced mutation with auth context
export function useActualizarCliente() {
  const queryClient = useQueryClient();
  const { session } = useAuth();

  return useMutation({
    mutationFn: async ({ id, data }) => {
      if (!session?.accessToken) {
        throw new Error("No active session");
      }
      return clientesApi.actualizarCliente(id, data);
    },
    onSuccess: (updated) => {
      // Invalidate with proper sequence
      queryClient.invalidateQueries({
        queryKey: [
          "clientes",
          "detail",
          "sequence",
          updated.cliente.COrgSecuencia,
        ],
      });
    },
    onError: (error) => {
      if (error.message.includes("No active session")) {
        signIn("keycloak");
      }
    },
  });
}
```

## 📊 Assessment Summary

### Strengths (8/10)

- ✅ **Solid architecture** with industry-standard tools
- ✅ **Proper token management** with refresh mechanism
- ✅ **Good TypeScript integration**
- ✅ **Consistent API patterns**
- ✅ **Enterprise-ready** with Keycloak

### Areas for Improvement (6/10)

- ⚠️ **Error handling** could be more robust
- ⚠️ **User experience** during auth failures
- ⚠️ **Security** (commented permissions)
- ⚠️ **Performance** optimizations needed

## 🎯 Recommendations Priority

### HIGH Priority

1. **Implement proper error handling and user feedback**
2. **Uncomment and implement module permissions**
3. **Add loading states during auth operations**

### MEDIUM Priority

1. **Add centralized auth state management**
2. **Optimize React Query integration**
3. **Implement API error interceptors**

### LOW Priority

1. **Add advanced features like optimistic updates**
2. **Implement audit logging**
3. **Add session analytics**

## 🔧 Implementation Checklist

- [ ] Enhance SessionGuard with proper error handling
- [ ] Implement module permissions in middleware
- [ ] Add centralized auth state management hook
- [ ] Optimize React Query configuration
- [ ] Add API error interceptors
- [ ] Implement user feedback for auth operations
- [ ] Add loading states and error boundaries
- [ ] Test token refresh scenarios
- [ ] Add security headers
- [ ] Implement session timeout warnings

## 📚 Additional Resources

- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Keycloak Integration Guide](https://www.keycloak.org/docs/latest/securing_apps/)
- [React Query Best Practices](https://tanstack.com/query/latest/docs/react/guides/best-practices)
- [JWT Security Best Practices](https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/)

---

**Last Updated:** December 2024  
**Version:** 1.0  
**Author:** Development Team
