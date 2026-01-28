"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  invitationFormSchema,
  InvitationFormData,
} from "../schemas/invitation-schema";

interface InvitationFormProps {
  onSubmit: (data: InvitationFormData) => Promise<void>;
  isLoading?: boolean;
  error?: string;
  success?: boolean;
}

export function InvitationForm({
  onSubmit,
  isLoading = false,
  error,
  success,
}: InvitationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InvitationFormData>({
    resolver: zodResolver(invitationFormSchema),
    defaultValues: {
      email: "",
      role: "warehouse_manager",
    },
  });

  const onFormSubmit = async (data: InvitationFormData) => {
    await onSubmit(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-md bg-green-50 p-4">
          <p className="text-sm font-medium text-green-800">
            Invitation sent successfully! The user will receive an email to set
            their password. Redirecting...
          </p>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Email *
        </label>
        <input
          type="email"
          id="email"
          {...register("email")}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="usuario@ejemplo.com"
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          The user will receive an email to set their password
        </p>
      </div>

      <div>
        <label
          htmlFor="role"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Role to assign *
        </label>
        <select
          id="role"
          {...register("role")}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="warehouse_manager">Warehouse Manager</option>
          <option value="org_admin">Organization Admin</option>
        </select>
        {errors.role && (
          <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          The user will receive this role and access to the corresponding
          resources
        </p>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? "Creating..." : "Create Invitation"}
        </button>
      </div>
    </form>
  );
}
