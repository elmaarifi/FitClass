import { useState } from "react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { ApiError } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import { useCreateGroup, useAddGroupMembers, useGroups, useRemoveGroupMember } from "../hooks/useGroups";
import { useMembers } from "../hooks/useMembers";
import type { AuthMember, TrainingGroup } from "../types";

const fieldClass = "mt-2 w-full rounded-xl border bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-sage-700/30";
const buttonDisabledClass = "disabled:cursor-not-allowed disabled:opacity-60";

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

interface MemberRowProps {
  person: AuthMember;
  index: number;
  badge?: string;
  action?: ReactNode;
}

function MemberRow({ person, index, badge, action }: MemberRowProps) {
  return (
    <li className="directory-row">
      <span className={`directory-avatar avatar-tone-${index % 3}`} aria-hidden="true">{initials(person.name)}</span>
      <div className="min-w-0 flex-1">
        <p className="directory-name">{person.name}</p>
        <p className="directory-email">{person.email}</p>
      </div>
      {badge && <span className="shrink-0 rounded-full bg-sage-200 px-3 py-1 text-xs font-bold text-sage-900">{badge}</span>}
      {action}
    </li>
  );
}

interface MemberCheckboxListProps {
  label: string;
  candidates: AuthMember[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  namePrefix: string;
}

function MemberCheckboxList({ label, candidates, selectedIds, onToggle, namePrefix }: MemberCheckboxListProps) {
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-semibold text-sage-900">{label}</legend>
      {candidates.length === 0 ? (
        <p className="mt-2 text-sm text-muted">No other members available to add right now.</p>
      ) : (
        <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
          {candidates.map((candidate) => {
            const inputId = `${namePrefix}-${candidate.id}`;
            const checked = selectedIds.includes(candidate.id);
            return (
              <li key={candidate.id}>
                <label
                  htmlFor={inputId}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors ${checked ? "border-sage-700 bg-sage-100" : "border-sage-900/15 bg-paper"}`}
                >
                  <input
                    id={inputId}
                    name="memberIds"
                    type="checkbox"
                    value={candidate.id}
                    checked={checked}
                    onChange={() => onToggle(candidate.id)}
                    className="size-4 shrink-0 accent-sage-900"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-sage-900">{candidate.name}</span>
                    <span className="block truncate text-xs text-muted">{candidate.email}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </fieldset>
  );
}

interface SelectedGroupCardProps {
  group: TrainingGroup;
  members: AuthMember[];
}

function SelectedGroupCard({ group, members }: SelectedGroupCardProps) {
  const addMutation = useAddGroupMembers();
  const removeMutation = useRemoveGroupMember();
  const [memberIdsToAdd, setMemberIdsToAdd] = useState<string[]>([]);

  const groupMemberIds = new Set(group.members.map((member) => member.id));
  const availableToAdd = members.filter((member) => member.role === "member" && !groupMemberIds.has(member.id));

  function toggleToAdd(id: string): void {
    addMutation.reset();
    setMemberIdsToAdd((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function handleAddMembers(): Promise<void> {
    if (memberIdsToAdd.length === 0) return;
    try {
      await addMutation.mutateAsync({ groupId: group.id, memberIds: memberIdsToAdd });
      setMemberIdsToAdd([]);
    } catch {
      // Error message is shown below from addMutation.error.
    }
  }

  async function handleRemove(memberId: string): Promise<void> {
    try {
      await removeMutation.mutateAsync({ groupId: group.id, memberId });
    } catch {
      // Error message is shown below from removeMutation.error.
    }
  }

  return (
    <section className="directory-card" aria-labelledby="selected-group-title">
      <div className="directory-heading">
        <div>
          <p className="eyebrow">GROUP DETAILS</p>
          <h2 id="selected-group-title">{group.name}</h2>
        </div>
        <span className="directory-count">{group.members.length} {group.members.length === 1 ? "member" : "members"}</span>
      </div>
      <p className="mt-4 text-sm text-muted">Trainer: <span className="font-semibold text-sage-900">{group.trainer.name}</span> ({group.trainer.email})</p>

      {(removeMutation.isError || addMutation.isError) && (
        <div className="mt-4 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
          {removeMutation.isError
            ? errorMessage(removeMutation.error, "Could not remove this member.")
            : errorMessage(addMutation.error, "Could not add the selected members.")}
        </div>
      )}

      {group.members.length === 0 ? (
        <p className="mt-6 text-sm text-muted">This group has no members yet. Add members below.</p>
      ) : (
        <ul className="directory-list">
          {group.members.map((person, index) => (
            <MemberRow
              key={person.id}
              person={person}
              index={index}
              action={
                <button
                  type="button"
                  onClick={() => { void handleRemove(person.id); }}
                  disabled={removeMutation.isPending}
                  aria-label={`Remove ${person.name} from ${group.name}`}
                  className={`shrink-0 rounded-full border border-sage-900/20 bg-paper px-3 py-1.5 text-xs font-bold text-sage-900 transition-colors hover:bg-blush-100 ${buttonDisabledClass}`}
                >
                  {removeMutation.isPending && removeMutation.variables?.memberId === person.id ? "Removing..." : "Remove"}
                </button>
              }
            />
          ))}
        </ul>
      )}

      <div className="mt-6 border-t border-beige pt-4">
        <h3 className="font-semibold text-sage-900">Add members to this group</h3>
        <p className="mt-1 text-xs text-muted">Members already in another trainer&apos;s group cannot be moved here.</p>
        <MemberCheckboxList
          label="Available members"
          candidates={availableToAdd}
          selectedIds={memberIdsToAdd}
          onToggle={toggleToAdd}
          namePrefix={`add-${group.id}`}
        />
        <button
          type="button"
          onClick={() => { void handleAddMembers(); }}
          disabled={memberIdsToAdd.length === 0 || addMutation.isPending}
          className={`primary-action mt-4 text-sm font-semibold ${buttonDisabledClass}`}
        >
          {addMutation.isPending ? "Adding..." : "Add selected members"}
        </button>
      </div>
    </section>
  );
}

interface CreateGroupFormProps {
  members: AuthMember[];
  onCreated: (group: TrainingGroup) => void;
}

interface CreateGroupFormValues {
  name: string;
}

function CreateGroupForm({ members, onCreated }: CreateGroupFormProps) {
  const createMutation = useCreateGroup();
  const [initialMemberIds, setInitialMemberIds] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupFormValues>({
    mode: "onTouched",
    defaultValues: { name: "" },
  });

  function toggleInitialMember(id: string): void {
    clearErrors("root");
    setInitialMemberIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");
    createMutation.reset();

    try {
      const created = await createMutation.mutateAsync({
        name: values.name.trim(),
        memberIds: initialMemberIds,
      });
      reset();
      setInitialMemberIds([]);
      onCreated(created);
    } catch (error: unknown) {
      setError("root", { type: "server", message: errorMessage(error, "Something went wrong. Please try again.") });
    }
  });

  return (
    <form
      className="member-form-card"
      onSubmit={(event) => { void onSubmit(event); }}
      noValidate
      aria-labelledby="create-group-title"
    >
      <p className="eyebrow"><span className="eyebrow-line" /> NEW GROUP</p>
      <h2 id="create-group-title" className="member-form-title">Create a group</h2>
      <p className="mt-2 text-sm text-muted">You will be the trainer of this group. You can add members now or later.</p>

      <div className="mt-5">
        <label className="block text-sm font-semibold text-sage-900" htmlFor="group-name">Group name</label>
        <input
          id="group-name"
          type="text"
          placeholder="e.g. Morning Pilates"
          maxLength={80}
          className={`${fieldClass} ${errors.name ? "border-error" : "border-sage-900/15"}`}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "group-name-error" : undefined}
          {...register("name", {
            required: "Group name is required",
            maxLength: { value: 80, message: "Group name must be 80 characters or fewer" },
            validate: (value) => value.trim().length > 0 || "Group name is required",
          })}
        />
        {errors.name && <p id="group-name-error" className="mt-2 text-sm text-error" role="alert">{errors.name.message}</p>}
      </div>

      <MemberCheckboxList
        label="Initial members (optional)"
        candidates={members.filter((member) => member.role === "member")}
        selectedIds={initialMemberIds}
        onToggle={toggleInitialMember}
        namePrefix="create"
      />

      {errors.root?.message && (
        <div className="mt-4 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
          {errors.root.message}
        </div>
      )}

      {createMutation.isSuccess && (
        <div className="mt-4 rounded-xl border border-sage-700/25 bg-sage-100 px-4 py-3 text-sm text-sage-900" role="status">
          {createMutation.data.name} was created.
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting || createMutation.isPending}
        className={`primary-action mt-6 w-full text-sm font-semibold ${buttonDisabledClass}`}
      >
        {isSubmitting || createMutation.isPending ? "Creating..." : "Create group"}
      </button>
    </form>
  );
}

function TrainerGroupsView() {
  const groupsQuery = useGroups();
  const membersQuery = useMembers();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const groups = groupsQuery.data ?? [];
  const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? groups[0] ?? null;

  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="groups-title">
      <div className="max-w-2xl">
        <p className="eyebrow"><span className="eyebrow-line" /> TRAINER WORKSPACE</p>
        <h1 id="groups-title" className="section-title">Training groups</h1>
        <p className="mt-3 text-base leading-7 text-muted">Organize members into your own training groups and manage each group&apos;s roster.</p>
      </div>

      <div className="member-workspace">
        <div className="space-y-6">
          <div className="directory-card">
            <div className="directory-heading">
              <div>
                <p className="eyebrow">YOUR GROUPS</p>
                <h2>Owned by you</h2>
              </div>
              {groupsQuery.data && (
                <span className="directory-count">{groups.length} {groups.length === 1 ? "group" : "groups"}</span>
              )}
            </div>

            {groupsQuery.isPending ? (
              <p className="mt-6 text-sm text-muted" role="status">Loading your groups...</p>
            ) : groupsQuery.isError ? (
              <div className="mt-6 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
                <p>{errorMessage(groupsQuery.error, "Could not load your groups.")}</p>
                <button type="button" onClick={() => { void groupsQuery.refetch(); }} className="mt-2 font-semibold underline underline-offset-4">Try again</button>
              </div>
            ) : groups.length === 0 ? (
              <p className="mt-6 text-sm text-muted">You do not own any training groups yet. Create your first group using the form on the right.</p>
            ) : (
              <ul className="directory-list">
                {groups.map((group) => {
                  const isSelected = selectedGroup?.id === group.id;
                  return (
                    <li key={group.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedGroupId(group.id)}
                        className={`w-full rounded-2xl border p-4 text-left transition-colors ${isSelected ? "border-sage-700 bg-sage-100" : "border-sage-900/15 bg-paper hover:bg-sage-100/50"}`}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="font-semibold text-sage-900">{group.name}</span>
                          <span className="text-xs font-semibold text-sage-700">{group.members.length} {group.members.length === 1 ? "member" : "members"}</span>
                        </span>
                        <span className="mt-1 block text-xs text-muted">
                          {group.members.length > 0 ? group.members.map((member) => member.name).join(", ") : "No members yet"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {selectedGroup && (
            <SelectedGroupCard
              key={selectedGroup.id}
              group={selectedGroup}
              members={membersQuery.data ?? []}
            />
          )}
        </div>

        {membersQuery.isError ? (
          <div className="directory-card space-y-3">
            <p className="text-sm text-error" role="alert">
              {errorMessage(membersQuery.error, "Could not load members for group assignment.")}
            </p>
            <button type="button" onClick={() => { void membersQuery.refetch(); }} className="secondary-action text-sm font-semibold">Try again</button>
          </div>
        ) : membersQuery.isPending ? (
          <div className="member-form-card"><p className="text-sm text-muted" role="status">Loading members...</p></div>
        ) : (
          <CreateGroupForm
            members={membersQuery.data}
            onCreated={(created) => setSelectedGroupId(created.id)}
          />
        )}
      </div>
    </section>
  );
}

function MemberGroupView() {
  const groupsQuery = useGroups();
  const { member } = useAuth();

  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="groups-title">
      <div className="max-w-2xl">
        <p className="eyebrow"><span className="eyebrow-line" /> YOUR TRAINING</p>
        <h1 id="groups-title" className="section-title">My group</h1>
        <p className="mt-3 text-base leading-7 text-muted">See your assigned training group, your trainer, and your fellow members.</p>
      </div>

      {groupsQuery.isPending ? (
        <div className="directory-card"><p className="text-sm text-muted" role="status">Loading your group...</p></div>
      ) : groupsQuery.isError ? (
        <div className="directory-card">
          <div className="rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
            <p>{errorMessage(groupsQuery.error, "Could not load your group.")}</p>
            <button type="button" onClick={() => { void groupsQuery.refetch(); }} className="mt-2 font-semibold underline underline-offset-4">Try again</button>
          </div>
        </div>
      ) : groupsQuery.data.length === 0 ? (
        <div className="directory-card" role="status">
          <p className="eyebrow">NO GROUP ASSIGNED</p>
          <h2 className="mt-2 font-display text-2xl text-sage-900">You are not assigned to a group yet</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Your trainer can add you to one of their training groups. Once you are assigned, your group details will appear here.
          </p>
        </div>
      ) : (
        groupsQuery.data.map((group) => (
          <article key={group.id} className="directory-card" aria-label={`Group ${group.name}`}>
            <div className="directory-heading">
              <div>
                <p className="eyebrow">ASSIGNED GROUP</p>
                <h2>{group.name}</h2>
              </div>
              <span className="directory-count">{group.members.length} {group.members.length === 1 ? "member" : "members"}</span>
            </div>
            <p className="mt-4 text-sm text-muted">
              Trainer: <span className="font-semibold text-sage-900">{group.trainer.name}</span> (<a className="underline underline-offset-4" href={`mailto:${group.trainer.email}`}>{group.trainer.email}</a>)
            </p>

            <h3 className="mt-6 text-sm font-semibold text-sage-900">Group members</h3>
            <ul className="directory-list">
              {group.members.map((person, index) => (
                <MemberRow
                  key={person.id}
                  person={person}
                  index={index}
                  badge={person.id === member?.id ? "You" : undefined}
                />
              ))}
            </ul>
          </article>
        ))
      )}
    </section>
  );
}

export function GroupsPage() {
  const { member } = useAuth();

  if (member?.role === "trainer") {
    return <TrainerGroupsView />;
  }

  return <MemberGroupView />;
}
