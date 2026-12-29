import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPlan, fetchPlan, fetchPlans } from "../api/plans";
import { fetchGroups } from "../api/groups";
import { ApiError } from "../api/auth";
import { useAuth } from "./useAuth";
import type { TrainingPlan } from "../types";

// Query keys include the signed-in member id so cached data is never shared across accounts.
export function usePlans() {
  const { member } = useAuth();

  return useQuery({
    queryKey: ["plans", member?.id],
    queryFn: ({ signal }) => fetchPlans(signal),
    enabled: Boolean(member),
  });
}

export function usePlan(planId: string | null) {
  const { member } = useAuth();

  return useQuery({
    queryKey: ["plans", member?.id, "detail", planId],
    queryFn: ({ signal }) => {
      if (!planId) {
        throw new ApiError("No training plan selected.", 400);
      }
      return fetchPlan(planId, signal);
    },
    enabled: Boolean(planId && member),
  });
}

export function usePlanGroups() {
  const { member } = useAuth();

  return useQuery({
    queryKey: ["groups", "for-plans", member?.id],
    queryFn: ({ signal }) => fetchGroups(signal),
    enabled: Boolean(member),
  });
}

export function useCreatePlan() {
  const queryClient = useQueryClient();
  const { member } = useAuth();

  return useMutation({
    mutationFn: createPlan,
    onSuccess: (created) => {
      queryClient.setQueryData<TrainingPlan[]>(["plans", member?.id], (current) => {
        if (!current) return [created];
        return current.some((plan) => plan.id === created.id)
          ? current.map((plan) => (plan.id === created.id ? created : plan))
          : [created, ...current];
      });
      void queryClient.invalidateQueries({ queryKey: ["plans", member?.id] });
    },
  });
}
