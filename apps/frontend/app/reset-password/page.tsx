"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const schema = z
  .object({
    newPassword: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type Values = z.infer<typeof schema>;

function ResetPasswordContent() {
  const [loading, startTransition] = useTransition();
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");

  const form = useForm<Values>({
    defaultValues: {
      confirmPassword: "",
      newPassword: "",
    },
    resolver: zodResolver(schema),
  });

  function onSubmit(values: Values) {
    if (!token) {
      toast.error("Invalid reset link. Please request a new one.");
      return;
    }

    startTransition(async () => {
      const result = await authClient.$fetch("/reset-password", {
        body: {
          newPassword: values.newPassword,
          token,
        },
        method: "POST",
      });

      if (result?.error) {
        toast.error("Reset link is invalid or expired. Request a new email.");
        return;
      }

      toast.success("Password updated. You can now sign in.");
      router.push("/sign-in");
    });
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-[#0e5829] via-[#2c854d] to-[#ffffff] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Reset password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FieldGroup>
              <Controller
                name="newPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>New password</FieldLabel>
                    <Input {...field} type="password" autoComplete="new-password" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Confirm password</FieldLabel>
                    <Input {...field} type="password" autoComplete="new-password" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>
            <Button className="w-full" type="submit" disabled={loading || !token}>
              {loading ? "Saving..." : "Update password"}
            </Button>
          </form>
          <div className="mt-4 flex items-center justify-between text-sm">
            <Link href="/forget-password" className="underline">
              Request a new link
            </Link>
            <Link href="/sign-in" className="underline">
              Back to sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
