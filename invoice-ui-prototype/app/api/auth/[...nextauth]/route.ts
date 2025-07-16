// 2. Archivo: app/api/auth/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";
import jwt from "jsonwebtoken";
import { JWT } from "next-auth/jwt";

// Configuración de tipos
declare module "next-auth" {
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
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    idToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    error?: string;
    organizationId?: string;
    modules?: string[];
    roles?: string[];
  }
}

async function refreshAccessToken(token: JWT) {
  try {
    const url = `${process.env.KEYCLOAK_ISSUER}/protocol/openid-connect/token`;

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.KEYCLOAK_CLIENT_ID!,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken!,
      }),
    });

    const refreshedTokens = await response.json();
    console.log("refreshedTokens:");
    console.log(refreshedTokens);

    if (!response.ok) {
      throw refreshedTokens;
    }

    // Decodificar el nuevo token para obtener información actualizada
    const decodedToken: any = jwt.decode(refreshedTokens.access_token);
    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      idToken: refreshedTokens.id_token,
      expiresAt: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      organizationId: decodedToken?.organizationId,
      modules: decodedToken?.modules || [],
      roles: decodedToken?.realm_access?.roles || [],
    };
  } catch (error) {
    console.error("Error refreshing access token", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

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
  callbacks: {
    async jwt({ token, account, profile }) {
      // Primera vez que el usuario se loguea
      if (account && profile) {
        // TODO: delete:
        const decodedToken: any = jwt.decode(account.access_token!);

        console.log("decodedToken:");
        console.log(decodedToken);

        console.log(process.env.KEYCLOAK_ISSUER);

        return {
          ...token,
          accessToken: account.access_token,
          idToken: account.id_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at! * 1000,
          organizationId: decodedToken?.organizationId,
          modules: decodedToken?.modules || [],
          roles: decodedToken?.realm_access?.roles || [],
        };
      }

      // Verificar si el token ha expirado
      if (Date.now() < (token.expiresAt as number)) {
        return token;
      }

      // Token expirado, intentar refrescar
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      if (token.error) {
        session.error = token.error;
      }

      session.accessToken = token.accessToken;
      session.idToken = token.idToken;
      session.refreshToken = token.refreshToken;
      session.user = {
        ...session.user,
        id: token.sub!,
        organizationId: token.organizationId,
        modules: token.modules,
        roles: token.roles,
      };

      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  events: {
    async signOut({ token }) {
      // Logout de Keycloak
      if (token?.idToken) {
        const logoutUrl = `${
          process.env.KEYCLOAK_ISSUER
        }/protocol/openid-connect/logout?id_token_hint=${
          token.idToken
        }&post_logout_redirect_uri=${encodeURIComponent(
          process.env.NEXTAUTH_URL!
        )}`;

        try {
          await fetch(logoutUrl);
        } catch (error) {
          console.error("Error during Keycloak logout:", error);
        }
      }
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
