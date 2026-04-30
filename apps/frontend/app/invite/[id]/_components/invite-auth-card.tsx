"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const INVITE_SIGNUP_HEADER = "x-invitation-id";

const signInSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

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

type SignInValues = z.infer<typeof signInSchema>;
type SignUpValues = z.infer<typeof signUpSchema>;

export function InviteAuthCard({ invitationId }: { invitationId: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-up");
  const [loading, startTransition] = useTransition();

  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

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

  function handleSignInSubmit(values: SignInValues) {
    startTransition(async () => {
      await authClient.signIn.email(
        {
          callbackURL,
          email: values.email,
          password: values.password,
        },
        {
          onError: ({ error }) => {
            toast.error(error.message);
          },
          onSuccess: () => {
            toast.success("Signed in");
            router.replace(callbackURL);
          },
        },
      );
    });
  }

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
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button
          variant={mode === "sign-up" ? "default" : "outline"}
          onClick={() => setMode("sign-up")}
          type="button"
        >
          Create account
        </Button>
        <Button
          variant={mode === "sign-in" ? "default" : "outline"}
          onClick={() => setMode("sign-in")}
          type="button"
        >
          Sign in
        </Button>
      </div>

      {mode === "sign-up" ? (
        <form
          onSubmit={signUpForm.handleSubmit(handleSignUpSubmit)}
          className="space-y-3"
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
          <Button disabled={loading} type="submit">
            {loading ? "Creating..." : "Create account"}
          </Button>
        </form>
      ) : (
        <form
          onSubmit={signInForm.handleSubmit(handleSignInSubmit)}
          className="space-y-3"
        >
          <FieldGroup>
            <Controller
              name="email"
              control={signInForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Email</FieldLabel>
                  <Input {...field} type="email" autoComplete="email" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={signInForm.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Password</FieldLabel>
                  <Input {...field} type="password" autoComplete="current-password" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
          <Button disabled={loading} type="submit">
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      )}
    </div>
  );
}
