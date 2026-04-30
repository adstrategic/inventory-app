"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountSettingsContent } from "@/components/account-settings-content";

export function AccountSettingsPage() {
  const [activeTab, setActiveTab] = useState("empresa");
  const [prevPath, setPrevPath] = useState("/");
  const router = useRouter();

  useEffect(() => {
    const savedPath = sessionStorage.getItem("prevPath");
    if (savedPath) setPrevPath(savedPath);
  }, []);

  const handleGoBack = () => {
    router.push(prevPath);
  };

  const handleSave = () => {
    const data = document.getElementById(
      "account-settings-data",
    ) as HTMLInputElement;
    if (data) {
      const parsed = JSON.parse(data.value);
      console.log("✅ Saved data:", parsed);
      // Aquí puedes hacer fetch/post a un backend si deseas
      alert("Changes saved successfully!");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="flex h-16 items-center justify-between border-b bg-white px-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handleGoBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-medium">Account & Settings</h1>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Main content */}
        <div className="flex-1 p-0">
          <AccountSettingsContent />
        </div>
      </div>

      {/* Footer */}
      <footer className="flex h-14 items-center justify-end border-t bg-gray-800 px-4">
        <Button
          className="bg-green-500 hover:bg-green-600"
          onClick={handleSave}
        >
          Done & Save
        </Button>
      </footer>
    </div>
  );
}
