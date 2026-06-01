"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { SignInForm } from "@/components/forms/sign-in-form";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { getCallbackURL } from "@/lib/shared";
import Image from "next/image";

export default function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackURL = getCallbackURL(params);

  const handleAuthSuccess = () => {
    const destination = `/period/select?callbackURL=${encodeURIComponent(callbackURL)}`;
    router.push(destination);
  };

  return (
    <Card className="w-full rounded-none max-h-[90vh] overflow-y-auto">
      <CardHeader className="flex justify-center items-center">
        <Image
          src="/logocimaognbg.png"
          alt="CIMA logo"
          width={100}
          height={100}
          className="w-40"
        />
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <SignInForm onSuccess={handleAuthSuccess} callbackURL={callbackURL} />
        </div>
      </CardContent>
      <CardFooter>
        <div className="flex justify-center w-full border-t pt-4">
          <p className="text-center text-xs text-neutral-500">
            built by{" "}
            <Link
              href="https://addstrategic.com"
              className="underline"
              target="_blank"
            >
              <span className="text-[#2d8a8a] cursor-pointer">
                ADDSTRATEGIC LLC
              </span>
            </Link>
          </p>
        </div>
      </CardFooter>
    </Card>
  );
}
