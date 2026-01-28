import { usePaginationParams } from "./usePaginationParams";
import { useSearchParam } from "./useSearchParam";

/**
 * Combined hook for managing table URL parameters (pagination + search).
 * Single Responsibility: Orchestrating table URL parameter management
 */
export function useTableParams(searchParamName: string = "search") {
  const pagination = usePaginationParams();
  const search = useSearchParam(searchParamName);

  // Reset pagination when search changes
  const setSearchWithReset = (value: string) => {
    search.setSearch(value, true); // Always reset pagination on search
  };

  return {
    currentPage: pagination.currentPage,
    setPage: pagination.setPage,
    resetPage: pagination.resetPage,
    searchTerm: search.searchTerm,
    setSearch: setSearchWithReset,
  };
}
