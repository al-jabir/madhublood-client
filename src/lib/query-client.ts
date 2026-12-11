import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export const qc = new QueryClient({
  defaultOptions: {
    queries: {
      // Keep results warm while users move between sections. Explicitly
      // shorter intervals below remain in place for live feeds and badges.
      staleTime: 120000,
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retryDelay: 1000,
      retry: (failureCount, error) => {
        if (failureCount >= 1) return false;
        if (isAxiosError(error)) {
          const status = error.response?.status;
          if ((status && status < 500) || status === 503) return false;
        }
        return true;
      },
    },
  },
});
