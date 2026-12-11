import { api } from "@/services/http";

export interface EmergencyContact {
  id: string;
  nameBn: string;
  nameEn: string;
  type: "hospital" | "blood-bank" | "donor-association";
  phone: string;
  addressBn: string;
  addressEn: string;
  emergency24h: boolean;
}

export const emergencyContactsApi = {
  list: async (signal?: AbortSignal) =>
    (await api.get<EmergencyContact[]>("/blood-requests/emergency-contacts", { signal })).data,
};