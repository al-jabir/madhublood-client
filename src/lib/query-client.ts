import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export const qc = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      refetchOnWindowFocus: false,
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
