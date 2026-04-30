// 4. Archivo: app/onboarding/page.tsx
"use client";

import { useSession } from "@/lib/auth-client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    // This product is running Better Auth sessions; onboarding is only a fallback route.
    if (session) router.replace("/");
    if (session === null) router.replace("/sign-in");
  }, [router, session]);

  if (isPending) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-lg bg-white shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900">Onboarding</h2>
        <p className="mt-2 text-sm text-gray-600">
          Redirigiendo…
        </p>
      </div>
    </div>
  );
}
