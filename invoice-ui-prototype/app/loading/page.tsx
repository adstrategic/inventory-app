"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function LoadingScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleStart = () => {
    setIsLoading(true);
    // Simulate a short loading time before redirecting
    setTimeout(() => {
      router.push("/accesos-directos");
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-white to-gray-100">
      <div className="w-full max-w-md flex flex-col items-center justify-center gap-8 p-8">
        <div className="flex flex-col items-center justify-center gap-6">
          <img src="/logocimaognbg.png" width="" height="" alt="" />

          <h1 className="text-3xl font-bold text-gray-800 text-center">
            CIMA PRODUCE INC. Management System software
          </h1>
          <p className="text-[#2aa4d4] text-center">Powered By ADSTRATEGIC.</p>
        </div>

        <Button
          onClick={handleStart}
          disabled={isLoading}
          className="w-full py-6 text-lg bg-green-500 hover:bg-green-600 transition-all"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
              <span>Loading...</span>
            </div>
          ) : (
            "Start"
          )}
        </Button>
      </div>

      <div className="absolute bottom-4 text-sm text-gray-500">
        © 2025 ADSTRATEGIC - All rights reserved
      </div>
    </div>
  );
}
