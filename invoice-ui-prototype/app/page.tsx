"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Redirigir automáticamente a accesos directos al cargar la aplicación
    router.push("/loading");
  }, []);

  return null;
}
