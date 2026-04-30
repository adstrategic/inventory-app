"use client";

import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type { BankFormData } from "../schemas/bank-form-schema";
import type { Bank, BanksResponse } from "../types/server-types";

export const banksApi = {
  async listarBanks(params?: {
    page?: number;
    search?: string;
  }): Promise<BanksResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search ?? "");

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/banks?${searchParams}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<BanksResponse>(response);
  },

  async obtenerBank(secuencia: number): Promise<Bank> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/banks/${secuencia}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<Bank>(response);
  },

  async crearBank(data: BankFormData): Promise<Bank> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/banks`, {
      method: "POST",
      body: JSON.stringify(data),
    });

    const result = await handleApiResponse<{ bank: Bank }>(response);
    return result.bank;
  },

  async actualizarBank(
    secuencia: number,
    data: Partial<BankFormData>
  ): Promise<Bank> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/banks/${secuencia}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );

    const result = await handleApiResponse<{ bank: Bank }>(response);
    return result.bank;
  },

  async eliminarBank(secuencia: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/banks/${secuencia}`,
      {
        method: "DELETE",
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
