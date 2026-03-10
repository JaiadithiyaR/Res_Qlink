import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { parseWithLogging } from "@/lib/zod-logger";
import { z } from "zod";

export function useIncidents() {
  return useQuery({
    queryKey: [api.incidents.list.path],
    queryFn: async () => {
      const res = await fetch(api.incidents.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch incidents");
      const data = await res.json();
      return parseWithLogging(api.incidents.list.responses[200], data, "incidents.list");
    },
    refetchInterval: 5000, // Poll every 5 seconds for real-time dashboard feel
  });
}

export function useIncident(id: number) {
  return useQuery({
    queryKey: [api.incidents.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.incidents.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch incident");
      return parseWithLogging(api.incidents.get.responses[200], await res.json(), "incidents.get");
    },
    enabled: !!id,
  });
}

export function useCreateIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Record<string, any>) => {
      // Coerce numeric inputs if any come from forms as strings
      const validated = api.incidents.create.input.parse(data);
      const res = await fetch(api.incidents.create.path, {
        method: api.incidents.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        let details: any = null;
        try {
          details = await res.json();
        } catch (error) {
          details = null;
        }
        const message = details?.message || "Failed to create incident";
        const field = details?.field ? ` (${details.field})` : "";
        throw new Error(`${message}${field}`);
      }
      return parseWithLogging(api.incidents.create.responses[201], await res.json(), "incidents.create");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.incidents.list.path] }),
  });
}

export function useUpdateIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Record<string, any> }) => {
      const validated = api.incidents.update.input.parse(updates);
      const url = buildUrl(api.incidents.update.path, { id });
      const res = await fetch(url, {
        method: api.incidents.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update incident");
      return parseWithLogging(api.incidents.update.responses[200], await res.json(), "incidents.update");
    },
    onSuccess: (_, variables) => {
      // Invalidate and immediately refetch all incident queries
      queryClient.invalidateQueries({ queryKey: [api.incidents.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.incidents.get.path, variables.id] });
      
      // Force refetch after a small delay to ensure backend update is committed
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: [api.incidents.list.path] });
        queryClient.refetchQueries({ queryKey: [api.incidents.get.path, variables.id] });
      }, 100);
    },
  });
}

export function useAITriage() {
  return useMutation({
    mutationFn: async (description: string) => {
      const validated = api.triage.analyze.input.parse({ description });
      const res = await fetch(api.triage.analyze.path, {
        method: api.triage.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Triage analysis failed");
      return parseWithLogging(api.triage.analyze.responses[200], await res.json(), "triage.analyze");
    },
  });
}

export function useDispatchIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { incidentId: number; responderDetails: string; estimatedArrival: number | string }) => {
      // Coerce estimatedArrival to number from form
      const payload = {
        ...data,
        estimatedArrival: Number(data.estimatedArrival)
      };
      const validated = api.dispatch.send.input.parse(payload);
      
      const res = await fetch(api.dispatch.send.path, {
        method: api.dispatch.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Dispatch failed");
      return parseWithLogging(api.dispatch.send.responses[200], await res.json(), "dispatch.send");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.incidents.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.incidents.get.path, variables.incidentId] });
      queryClient.invalidateQueries({ queryKey: [api.analytics.metrics.path] });
    },
  });
}

export function useAutoDispatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (incidentId: number) => {
      const validated = api.dispatch.auto.input.parse({ incidentId });
      const res = await fetch(api.dispatch.auto.path, {
        method: api.dispatch.auto.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (res.status === 404) throw new Error("Incident not found");
      if (!res.ok) throw new Error("Auto dispatch failed");
      return parseWithLogging(api.dispatch.auto.responses[200], await res.json(), "dispatch.auto");
    },
    onSuccess: (_, incidentId) => {
      queryClient.invalidateQueries({ queryKey: [api.incidents.get.path, incidentId] });
      queryClient.invalidateQueries({ queryKey: [api.incidents.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dispatch.assignment.path, incidentId] });
    },
  });
}

export function useDispatchAssignment(incidentId: number) {
  return useQuery({
    queryKey: [api.dispatch.assignment.path, incidentId],
    queryFn: async () => {
      const url = buildUrl(api.dispatch.assignment.path, { incidentId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch dispatch assignment");
      return parseWithLogging(api.dispatch.assignment.responses[200], await res.json(), "dispatch.assignment");
    },
    enabled: !!incidentId,
    refetchInterval: 4000,
  });
}
