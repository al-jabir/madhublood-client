import { api } from "@/services/http";
export interface Example {
  kind: string;
  name: string;
  bloodGroup: string;
  area: string;
  hospital?: string;
  units?: number;
}
export interface DemoResult {
  demo: true;
  enabled: boolean;
  total: number;
  items: Example[];
}
export const demoApi = {
  list: async () => (await api.get<DemoResult>("/demo-data")).data,
  manage: async () => (await api.get<DemoResult>("/demo-data/manage")).data,
  visibility: (enabled: boolean) =>
    api.patch<DemoResult>("/demo-data/visibility", { enabled }),
  clear: () => api.delete("/demo-data"),
  generate: () => api.post("/demo-data"),
};
