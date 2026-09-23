import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leadsApi, useLeadsQueries } from "../services/leads.services";
import type {
  CreateLeadPayload,
  UpdateLeadPayload,
} from "../types/server-types";

export function useLeads() {
  const queries = useLeadsQueries();

  return useQuery({
    queryKey: queries.keys.list(),
    queryFn: () => leadsApi.list(),
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  const queries = useLeadsQueries();

  return useMutation({
    mutationFn: (payload: CreateLeadPayload) => leadsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  const queries = useLeadsQueries();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateLeadPayload }) =>
      leadsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  const queries = useLeadsQueries();

  return useMutation({
    mutationFn: (id: number) => leadsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
    },
  });
}
