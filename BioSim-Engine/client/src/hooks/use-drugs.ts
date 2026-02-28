import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertDrug } from "@shared/routes";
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

export function useDrugs() {
  return useQuery({
    queryKey: [api.drugs.list.path],
    queryFn: async () => {
      const res = await fetch(api.drugs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch drugs");
      const data = await res.json();
      return parseWithLogging(api.drugs.list.responses[200], data, "drugs.list");
    },
  });
}

export function useDrug(id: number) {
  return useQuery({
    queryKey: [api.drugs.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.drugs.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch drug");
      const data = await res.json();
      return parseWithLogging(api.drugs.get.responses[200], data, "drugs.get");
    },
  });
}

export function useCreateDrug() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (drug: InsertDrug) => {
      const validated = api.drugs.create.input.parse(drug);
      const res = await fetch(api.drugs.create.path, {
        method: api.drugs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.drugs.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create drug");
      }
      return api.drugs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.drugs.list.path] });
      toast({
        title: "Drug Synthesized",
        description: "New pharmaceutical profile added to the database.",
      });
    },
    onError: (error) => {
      toast({
        title: "Synthesis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
