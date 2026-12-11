import { api } from "@/services/http";
import type { InAppNotification, Items } from "@/types/api";
export const notificationsApi = {
  list: async (after?: string, signal?: AbortSignal) =>
    (
      await api.get<Items<InAppNotification>>("/notifications", {
        params: { after },
        signal,
      })
    ).data,
  markRead: (id: string) => api.patch("/notifications/" + id),
};
