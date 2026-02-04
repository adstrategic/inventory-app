"use client";

import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type { BankFormData } from "../schemas/bank-form-schema";
import type { Bank, BanksResponse } from "../types/server-types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();

  if (!session?.accessToken) {
    throw new Error("No hay sesión activa");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
}

export const banksApi = {
  async listarBanks(params?: {
    page?: number;
    search?: string;
  }): Promise<BanksResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search ?? "");

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/banks?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<BanksResponse>(response);
  },

  async obtenerBank(secuencia: number): Promise<Bank> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/banks/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Bank>(response);
  },

  async crearBank(data: BankFormData): Promise<Bank> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/banks`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    const result = await handleApiResponse<{ bank: Bank }>(response);
    return result.bank;
  },

  async actualizarBank(
    secuencia: number,
    data: Partial<BankFormData>
  ): Promise<Bank> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/banks/${secuencia}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    const result = await handleApiResponse<{ bank: Bank }>(response);
    return result.bank;
  },

  async eliminarBank(secuencia: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/banks/${secuencia}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    await handleApiResponse(response);
  },
};

export const useBanksQueries = () => ({
  keys: {
    all: ["banks"] as const,
    lists: () => [...useBanksQueries().keys.all, "list"] as const,
    list: (params: { page?: number; search?: string }) =>
      [...useBanksQueries().keys.lists(), params] as const,
    details: () => [...useBanksQueries().keys.all, "detail"] as const,
    detail: (secuencia: number) =>
      [...useBanksQueries().keys.details(), "sequence", secuencia] as const,
  },
});
