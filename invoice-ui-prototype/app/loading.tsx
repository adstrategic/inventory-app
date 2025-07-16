"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LoadingScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = () => {
    setIsLoading(true);
    // Simular un pequeño tiempo de carga antes de redirigir
    setTimeout(() => {
      router.push("/accesos-directos");
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-white to-gray-100">
      <div className="w-full max-w-md flex flex-col items-center justify-center gap-8 p-8">
        <div className="flex flex-col items-center justify-center gap-6">
          <img src="/logocimaognbg.png" width="" height="" alt="" />
          <p className="text-[#2aa4d4] text-center">Powered By ADSTRATEGIC.</p>
        </div>
        <div className="flex justify-center">
          <div className="w-20 h-20 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
        </div>
      </div>

      <div className="absolute bottom-4 text-sm text-gray-500">
        © 2025 ADSTRATEGIC - Todos los derechos reservados
      </div>
    </div>
  );
}
