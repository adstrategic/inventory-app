"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AlertCircle, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // If user is not authenticated, redirect to login
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  const handleGoHome = () => {
    router.push("/");
  };

  const handleGoBack = () => {
    router.back();
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const userRoles = session?.user?.roles || [];
  const isWarehouseManager = userRoles.includes("warehouse_manager");

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-2xl">Access Denied</CardTitle>
          <CardDescription>
            You don't have permission to access this page.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-600 mb-2">
              <strong>Your current role:</strong>{" "}
              {userRoles.length > 0 ? (
                <span className="capitalize">
                  {userRoles.join(", ").replace(/_/g, " ")}
                </span>
              ) : (
                <span className="text-gray-400">No role assigned</span>
              )}
            </p>
            {isWarehouseManager && (
              <p className="text-sm text-gray-600 mt-2">
                As a <strong>Warehouse Manager</strong>, you can only access the{" "}
                <strong>Dispatch Orders</strong> module.
              </p>
            )}
          </div>
          <div className="text-sm text-gray-500">
            <p>
              If you believe this is an error, please contact your
              administrator.
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button onClick={handleGoHome} className="w-full" variant="default">
            <Home className="mr-2 h-4 w-4" />
            Go to Home
          </Button>
          <Button
            onClick={handleGoBack}
            className="w-full"
            variant="outline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}






