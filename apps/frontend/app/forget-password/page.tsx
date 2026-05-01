"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const schema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

type Values = z.infer<typeof schema>;

export default function ForgetPasswordPage() {
  const [loading, startTransition] = useTransition();
  const [sent, setSent] = useState(false);
  const form = useForm<Values>({
    defaultValues: { email: "" },
    resolver: zodResolver(schema),
  });

  function onSubmit(values: Values) {
    startTransition(async () => {
      try {
        await authClient.$fetch("/request-password-reset", {
          body: {
            email: values.email,
            redirectTo: `${window.location.origin}/reset-password`,
          },
          method: "POST",
        });
        setSent(true);
      } catch {
        toast.error("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-[#0e5829] via-[#2c854d] to-[#ffffff] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{sent ? "Check your email" : "Forgot your password?"}</CardTitle>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                If this email exists in our system, we sent a reset link with further
                instructions.
              </p>
              <Link href="/sign-in" className="text-sm underline inline-block">
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FieldGroup>
                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Email</FieldLabel>
                        <Input {...field} type="email" autoComplete="email" />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </FieldGroup>
                <Button className="w-full" type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send reset link"}
                </Button>
              </form>
              <Link href="/sign-in" className="text-sm underline mt-4 inline-block">
                Back to sign in
              </Link>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
