"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import { banksApi, useBanksQueries } from "../services/banks.services";
import type { BanksResponse } from "../types/server-types";
import type { BankFormData } from "../schemas/bank-form-schema";
import type { ActualizarBankData } from "../schemas/bank-form-schema";

export function useBanks(params?: {
  page?: number;
  search?: string;
  enabled?: boolean;
}) {
  const queries = useBanksQueries();
  const { enabled = true, ...queryParams } = params ?? {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => banksApi.listarBanks(queryParams),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useBank(secuencia: number, enabled = true) {
  const queries = useBanksQueries();

  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => banksApi.obtenerBank(secuencia),
    enabled: enabled && !!secuencia,
    staleTime: 10 * 60 * 1000,
  });
}

export function useCrearBank() {
  const queryClient = useQueryClient();
  const queries = useBanksQueries();

  return useMutation({
    mutationFn: (data: BankFormData) => banksApi.crearBank(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

export function useActualizarBank() {
  const queryClient = useQueryClient();
  const queries = useBanksQueries();

  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: ActualizarBankData;
    }) => banksApi.actualizarBank(secuencia, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(updated.BOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

export function useEliminarBank() {
  const queryClient = useQueryClient();
  const queries = useBanksQueries();

  return useMutation({
    mutationFn: (secuencia: number) => banksApi.eliminarBank(secuencia),
    onSuccess: (_, secuencia) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(secuencia),
      });
    },
  });
}
