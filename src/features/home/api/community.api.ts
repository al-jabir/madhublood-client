import { api } from "@/services/http";
export interface Stats {
  activeRequests: number;
  availableDonors: number;
  recordedDonations: number;
  contributingDonors: number;
}
export const communityApi = {
  stats: async (signal?: AbortSignal) =>
    (await api.get<Stats>("/community-stats", { signal })).data,
};
