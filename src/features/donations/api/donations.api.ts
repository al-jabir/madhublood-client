import { api } from "@/services/http";
import type { DonationRecord, Items } from "@/types/api";
export const donationsApi = {
  list: async (after?: string) =>
    (
      await api.get<Items<DonationRecord>>("/donors/donations", {
        params: { after },
      })
    ).data,
  record: (data: unknown) => api.post("/donors/donations", data),
  summary: async () => (await api.get<{ lastDonation?: string; nextEligibleDate?: string; totalDonations: number; milestone?: string }>("/donors/donations/summary")).data,
  remove: (id: string) => api.delete(`/donors/donations/${id}`),
};
