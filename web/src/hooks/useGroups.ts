import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addGroupMembers, createGroup, fetchGroup, fetchGroups, removeGroupMember } from "../api/groups";
import { ApiError } from "../api/auth";

export function useGroups() {
  return useQuery({
    queryKey: ["groups"],
    queryFn: ({ signal }) => fetchGroups(signal),
  });
}

export function useGroup(groupId: string | null) {
  return useQuery({
    queryKey: ["groups", groupId],
    queryFn: ({ signal }) => {
      if (!groupId) {
        throw new ApiError("No group selected.", 400);
      }
      return fetchGroup(groupId, signal);
    },
    enabled: Boolean(groupId),
  });
}

function useInvalidateGroups() {
  const queryClient = useQueryClient();

  return () => {
    void queryClient.invalidateQueries({ queryKey: ["groups"] });
  };
}

export function useCreateGroup() {
  const invalidate = useInvalidateGroups();

  return useMutation({
    mutationFn: createGroup,
    onSuccess: invalidate,
  });
}

export function useAddGroupMembers() {
  const invalidate = useInvalidateGroups();

  return useMutation({
    mutationFn: addGroupMembers,
    onSuccess: invalidate,
  });
}

export function useRemoveGroupMember() {
  const invalidate = useInvalidateGroups();

  return useMutation({
    mutationFn: removeGroupMember,
    onSuccess: invalidate,
  });
}
