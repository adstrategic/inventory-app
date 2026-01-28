import { useQuery } from "@tanstack/react-query";
import { membersApi, useMembersQueries } from "../services/members.service";
import { MembersResponse } from "../types/server-types";

// Hook to get members list
export function useMembers(params?: { enabled?: boolean }) {
  const queries = useMembersQueries();
  const { enabled = true } = params || {};

  return useQuery({
    queryKey: queries.keys.list(),
    queryFn: () => membersApi.getMembers(),
    enabled,
  });
}
