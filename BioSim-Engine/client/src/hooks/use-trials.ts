import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertTrial } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useTrials() {
  return useQuery({
    queryKey: [api.trials.list.path],
    queryFn: async () => {
      const res = await fetch(api.trials.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trials");
      const data = await res.json();
      return parseWithLogging(api.trials.list.responses[200], data, "trials.list");
    },
  });
}

export function useTrial(id: number) {
  return useQuery({
    queryKey: [api.trials.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.trials.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch trial");
      const data = await res.json();
      return parseWithLogging(api.trials.get.responses[200], data, "trials.get");
    },
  });
}

export function useTrialResults(id: number) {
  return useQuery({
    queryKey: [api.trials.results.path, id],
    queryFn: async () => {
      const url = buildUrl(api.trials.results.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return [];
      if (!res.ok) throw new Error("Failed to fetch trial results");
      const data = await res.json();
      return parseWithLogging(api.trials.results.responses[200], data, "trials.results");
    },
    // Poll every 3 seconds if results are empty (simulating waiting for AI to finish processing)
    refetchInterval: (query) => {
      const data = query.state.data;
      return Array.isArray(data) && data.length > 0 ? false : 3000;
    },
  });
}

export function useCreateTrial() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (trial: InsertTrial) => {
      const validated = api.trials.create.input.parse(trial);
      const res = await fetch(api.trials.create.path, {
        method: api.trials.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.trials.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to initialize trial");
      }
      return api.trials.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trials.list.path] });
    },
    onError: (error) => {
      toast({
        title: "Initialization Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useRunTrial() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, patientCount }: { id: number; patientCount: number }) => {
      const url = buildUrl(api.trials.run.path, { id });
      const res = await fetch(url, {
        method: api.trials.run.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientCount }),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Trial not found");
        throw new Error("Failed to start simulation");
      }
      return api.trials.run.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.trials.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.trials.get.path, variables.id] });
      toast({
        title: "Simulation Active",
        description: "AI human analogues are currently being evaluated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Simulation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
