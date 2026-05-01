"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const INVITE_SIGNUP_HEADER = "x-invitation-id";

const signUpSchema = z
  .object({
    firstName: z.string().min(1, "First name is required."),
    lastName: z.string().min(1, "Last name is required."),
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    passwordConfirmation: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match.",
    path: ["passwordConfirmation"],
  });

type SignUpValues = z.infer<typeof signUpSchema>;

export function InviteAuthCard({ invitationId }: { invitationId: string }) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();

  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      passwordConfirmation: "",
    },
  });

  const callbackURL = `/invite/${invitationId}`;

  function handleSignUpSubmit(values: SignUpValues) {
    startTransition(async () => {
      await authClient.signUp.email({
        callbackURL,
        email: values.email,
        name: `${values.firstName} ${values.lastName}`.trim(),
        password: values.password,
        fetchOptions: {
          headers: {
            [INVITE_SIGNUP_HEADER]: invitationId,
          },
          onError: ({ error }) => {
            toast.error(error.message);
          },
          onSuccess: () => {
            toast.success("Account created. Continue with invitation.");
            router.replace(callbackURL);
          },
        },
      });
    });
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={signUpForm.handleSubmit(handleSignUpSubmit)}
        className="space-y-4"
      >
        <FieldGroup>
          <div className="grid grid-cols-2 gap-3">
            <Controller
              name="firstName"
              control={signUpForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>First name</FieldLabel>
                  <Input {...field} autoComplete="given-name" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="lastName"
              control={signUpForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Last name</FieldLabel>
                  <Input {...field} autoComplete="family-name" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
          <Controller
            name="email"
            control={signUpForm.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Email</FieldLabel>
                <Input {...field} type="email" autoComplete="email" />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <Controller
              name="password"
              control={signUpForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Password</FieldLabel>
                  <Input {...field} type="password" autoComplete="new-password" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="passwordConfirmation"
              control={signUpForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Confirm password</FieldLabel>
                  <Input {...field} type="password" autoComplete="new-password" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </FieldGroup>
        <Button disabled={loading} type="submit" className="w-full">
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <div className="relative flex items-center gap-3">
        <div className="flex-1 border-t" />
        <span className="text-xs text-muted-foreground uppercase tracking-wider">or</span>
        <div className="flex-1 border-t" />
      </div>

      <Button asChild variant="outline" className="w-full">
        <Link href={`/sign-in?callbackUrl=${encodeURIComponent(callbackURL)}`}>
          Sign in to existing account
        </Link>
      </Button>
    </div>
  );
}
