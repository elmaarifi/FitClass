import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createMemberAccount, fetchMembers } from "../api/members";

export function useMembers() {
  return useQuery({
    queryKey: ["members"],
    queryFn: ({ signal }) => fetchMembers(signal),
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMemberAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}
