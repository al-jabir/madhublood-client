import { api } from "@/services/http";
import type { DonationRecord, Items } from "@/types/api";
export const donationsApi = {
  linkableRequests: async () =>
    (
      await api.get<
        Items<{
          id: string;
          hospital: string;
          bloodGroup: string;
          requiredAt: string;
          timing?: "asap" | "scheduled";
        }>
      >("/donors/donations/linkable-requests")
    ).data,
  list: async (after?: string, signal?: AbortSignal) =>
    (
      await api.get<Items<DonationRecord>>("/donors/donations", {
        params: { after },
        signal,
      })
    ).data,
  record: (data: unknown) => api.post("/donors/donations", data),
  summary: async () =>
    (
      await api.get<{
        lastDonation?: string;
        nextEligibleDate?: string;
        totalDonations: number;
        milestone?: string;
      }>("/donors/donations/summary")
    ).data,
  remove: (id: string) => api.delete(`/donors/donations/${id}`),
};
