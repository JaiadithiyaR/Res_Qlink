import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { parseWithLogging } from "@/lib/zod-logger";

export function useAnalyticsMetrics() {
  return useQuery({
    queryKey: [api.analytics.metrics.path],
    queryFn: async () => {
      const res = await fetch(api.analytics.metrics.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics metrics");
      return parseWithLogging(api.analytics.metrics.responses[200], await res.json(), "analytics.metrics");
    },
    refetchInterval: 30000, // Update analytics every 30s
  });
}
