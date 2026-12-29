import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ApiError } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import { useCreatePlan, usePlan, usePlanGroups, usePlans } from "../hooks/usePlans";
import type { TrainingPlan } from "../types";

const fieldClass = "mt-2 w-full rounded-xl border bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-sage-700/30";
const buttonDisabledClass = "disabled:cursor-not-allowed disabled:opacity-60";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

interface PlanDetailsCardProps {
  planId: string;
  onClose: () => void;
}

function PlanDetailsCard({ planId, onClose }: PlanDetailsCardProps) {
  const planQuery = usePlan(planId);

  return (
    <section className="directory-card" aria-labelledby="plan-details-title">
      <div className="directory-heading">
        <div>
          <p className="eyebrow">PLAN DETAILS</p>
          <h2 id="plan-details-title">{planQuery.data ? planQuery.data.title : "Training plan"}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {planQuery.data && <span className="directory-count">{planQuery.data.group.name}</span>}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plan details"
            className="rounded-full border border-sage-900/20 bg-paper px-3 py-1.5 text-xs font-bold text-sage-900 transition-colors hover:bg-blush-100"
          >
            Close
          </button>
        </div>
      </div>

      {planQuery.isPending ? (
        <p className="mt-6 text-sm text-muted" role="status">Loading plan details...</p>
      ) : planQuery.isError ? (
        <div className="mt-6 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
          <p>{errorMessage(planQuery.error, "Could not load this training plan.")}</p>
          <button type="button" onClick={() => { void planQuery.refetch(); }} className="mt-2 font-semibold underline underline-offset-4">Try again</button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-sage-700">Description</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">
              {planQuery.data.description ?? "No description has been added to this plan yet."}
            </p>
          </div>
          <dl className="grid gap-3 border-t border-beige pt-4 text-xs text-muted sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-sage-900">Group</dt>
              <dd className="mt-1">{planQuery.data.group.name}</dd>
            </div>
            <div>
              <dt className="font-semibold text-sage-900">Created</dt>
              <dd className="mt-1">{formatDate(planQuery.data.createdAt)}</dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}

interface CreatePlanFormProps {
  groupId: string;
  groupName: string | null;
  onCreated: (plan: TrainingPlan) => void;
}

interface CreatePlanFormValues {
  groupId: string;
  title: string;
  description: string;
}

function CreatePlanForm({ groupId, groupName, onCreated }: CreatePlanFormProps) {
  const createMutation = useCreatePlan();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreatePlanFormValues>({
    mode: "onTouched",
    defaultValues: { groupId, title: "", description: "" },
  });

  useEffect(() => {
    setValue("groupId", groupId, { shouldValidate: false });
  }, [groupId, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");
    createMutation.reset();

    try {
      const trimmedDescription = values.description.trim();
      const created = await createMutation.mutateAsync({
        groupId: values.groupId,
        title: values.title.trim(),
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
      });
      reset({ groupId: values.groupId, title: "", description: "" });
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
      aria-labelledby="create-plan-title"
    >
      <p className="eyebrow"><span className="eyebrow-line" /> NEW PLAN</p>
      <h2 id="create-plan-title" className="member-form-title">Create a training plan</h2>
      <p className="mt-2 text-sm text-muted">
        {groupName
          ? <>This plan will belong to <span className="font-semibold text-sage-900">{groupName}</span> and be visible to its members.</>
          : "Select one of your groups on the left to choose where this plan belongs."}
      </p>
      <input type="hidden" {...register("groupId", { required: "Select a group for this plan" })} />

      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-sage-900" htmlFor="plan-title">Plan title</label>
          <input
            id="plan-title"
            type="text"
            placeholder="e.g. 4-Week Strength Progression"
            maxLength={120}
            disabled={!groupId}
            className={`${fieldClass} ${errors.title ? "border-error" : "border-sage-900/15"}`}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "plan-title-error" : undefined}
            {...register("title", {
              required: "Plan title is required",
              maxLength: { value: 120, message: "Plan title must be 120 characters or fewer" },
              validate: (value) => value.trim().length > 0 || "Plan title is required",
            })}
          />
          {errors.title && <p id="plan-title-error" className="mt-2 text-sm text-error" role="alert">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-sage-900" htmlFor="plan-description">Description (optional)</label>
          <textarea
            id="plan-description"
            rows={4}
            maxLength={1000}
            placeholder="Outline the goals, weekly focus, or structure of this plan."
            disabled={!groupId}
            className={`${fieldClass} resize-y ${errors.description ? "border-error" : "border-sage-900/15"}`}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "plan-description-error" : undefined}
            {...register("description", {
              maxLength: { value: 1000, message: "Description must be 1,000 characters or fewer" },
            })}
          />
          {errors.description && <p id="plan-description-error" className="mt-2 text-sm text-error" role="alert">{errors.description.message}</p>}
        </div>
      </div>

      {errors.root?.message && (
        <div className="mt-4 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
          {errors.root.message}
        </div>
      )}

      {createMutation.isSuccess && !createMutation.isPending && (
        <div className="mt-4 rounded-xl border border-sage-700/25 bg-sage-100 px-4 py-3 text-sm text-sage-900" role="status">
          {createMutation.data.title} was added to {createMutation.data.group.name}.
        </div>
      )}

      <button
        type="submit"
        disabled={!groupId || isSubmitting || createMutation.isPending}
        className={`primary-action mt-6 w-full text-sm font-semibold ${buttonDisabledClass}`}
      >
        {isSubmitting || createMutation.isPending ? "Creating..." : "Create plan"}
      </button>
    </form>
  );
}

function PlanListButton({ plan, isSelected, onOpen }: { plan: TrainingPlan; isSelected: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onOpen}
      className={`w-full rounded-2xl border p-4 text-left transition-colors ${isSelected ? "border-sage-700 bg-sage-100" : "border-sage-900/15 bg-paper hover:bg-sage-100/50"}`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="font-semibold text-sage-900">{plan.title}</span>
        <span className="shrink-0 text-xs font-semibold text-sage-700">{isSelected ? "Opened" : "Open plan"}</span>
      </span>
      {plan.description && <span className="mt-2 line-clamp-2 block text-xs leading-5 text-muted">{plan.description}</span>}
    </button>
  );
}

function TrainerPlansView() {
  const groupsQuery = usePlanGroups();
  const plansQuery = usePlans();
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [openedPlanId, setOpenedPlanId] = useState<string | null>(null);

  const groups = groupsQuery.data ?? [];
  const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? groups[0] ?? null;
  const allPlans = plansQuery.data ?? [];
  const groupPlans = selectedGroup ? allPlans.filter((plan) => plan.groupId === selectedGroup.id) : [];

  function handleSelectGroup(groupId: string): void {
    setSelectedGroupId(groupId);
    setOpenedPlanId(null);
  }

  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="plans-title">
      <div className="max-w-2xl">
        <p className="eyebrow"><span className="eyebrow-line" /> TRAINER WORKSPACE</p>
        <h1 id="plans-title" className="section-title">Training plans</h1>
        <p className="mt-3 text-base leading-7 text-muted">Create training plans for the groups you coach and open them to review their details.</p>
      </div>

      <div className="member-workspace">
        <div className="space-y-6">
          <div className="directory-card">
            <div className="directory-heading">
              <div>
                <p className="eyebrow">YOUR GROUPS</p>
                <h2>Choose a group</h2>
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
              <div className="mt-6">
                <p className="text-sm leading-6 text-muted">
                  You do not own any training groups yet. A training plan always belongs to one group, so create a group first.
                </p>
                <Link to="/groups" className="secondary-action mt-5 text-sm font-semibold">Go to Groups</Link>
              </div>
            ) : (
              <div className="mt-5">
                <label htmlFor="trainer-plan-group" className="block text-sm font-semibold text-sage-900">Group</label>
                <select
                  id="trainer-plan-group"
                  value={selectedGroup?.id ?? ""}
                  onChange={(event) => handleSelectGroup(event.target.value)}
                  className={`${fieldClass} border-sage-900/15`}
                >
                  {groups.map((group) => (
                    <option key={group.id} value={group.id}>{group.name}</option>
                  ))}
                </select>
                {selectedGroup && (
                  <p className="mt-3 text-xs text-muted">
                    {selectedGroup.members.length} {selectedGroup.members.length === 1 ? "member" : "members"} in {selectedGroup.name}
                  </p>
                )}
              </div>
            )}
          </div>

          {selectedGroup && (
            <section className="directory-card" aria-labelledby="group-plans-heading">
              <div className="directory-heading">
                <div>
                  <p className="eyebrow">GROUP PLANS</p>
                  <h2 id="group-plans-heading">{selectedGroup.name}</h2>
                </div>
                {plansQuery.data && (
                  <span className="directory-count">{groupPlans.length} {groupPlans.length === 1 ? "plan" : "plans"}</span>
                )}
              </div>

              {plansQuery.isPending ? (
                <p className="mt-6 text-sm text-muted" role="status">Loading training plans...</p>
              ) : plansQuery.isError ? (
                <div className="mt-6 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
                  <p>{errorMessage(plansQuery.error, "Could not load training plans.")}</p>
                  <button type="button" onClick={() => { void plansQuery.refetch(); }} className="mt-2 font-semibold underline underline-offset-4">Try again</button>
                </div>
              ) : groupPlans.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-sage-900/20 bg-paper p-5" role="status">
                  <h3 className="font-semibold text-sage-900">No training plans in this group yet</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Create the first training plan for {selectedGroup.name} with the form on this page.
                  </p>
                </div>
              ) : (
                <ul className="directory-list">
                  {groupPlans.map((plan) => (
                    <li key={plan.id}>
                      <PlanListButton
                        plan={plan}
                        isSelected={openedPlanId === plan.id}
                        onOpen={() => setOpenedPlanId(plan.id)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {openedPlanId && <PlanDetailsCard planId={openedPlanId} onClose={() => setOpenedPlanId(null)} />}
        </div>

        <CreatePlanForm
          groupId={selectedGroup?.id ?? ""}
          groupName={selectedGroup?.name ?? null}
          onCreated={(created) => {
            setSelectedGroupId(created.groupId);
            setOpenedPlanId(created.id);
          }}
        />
      </div>
    </section>
  );
}

function MemberPlansView() {
  const { member } = useAuth();
  const groupsQuery = usePlanGroups();
  const plansQuery = usePlans();
  const [openedPlanId, setOpenedPlanId] = useState<string | null>(null);

  const memberGroups = (groupsQuery.data ?? []).filter((group) => group.members.some((person) => person.id === member?.id));
  const allPlans = plansQuery.data ?? [];
  const assignedGroup = memberGroups[0]
    ? { id: memberGroups[0].id, name: memberGroups[0].name }
    : allPlans[0]?.group ?? null;
  const plans = assignedGroup ? allPlans.filter((plan) => plan.groupId === assignedGroup.id) : [];

  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="plans-title">
      <div className="max-w-2xl">
        <p className="eyebrow"><span className="eyebrow-line" /> YOUR TRAINING</p>
        <h1 id="plans-title" className="section-title">Training plans</h1>
        <p className="mt-3 text-base leading-7 text-muted">Open and review the training plans shared with your training group.</p>
      </div>

      {groupsQuery.isPending || plansQuery.isPending ? (
        <div className="directory-card"><p className="text-sm text-muted" role="status">Loading your training plans...</p></div>
      ) : groupsQuery.isError || plansQuery.isError ? (
        <div className="directory-card">
          <div className="rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
            <p>{errorMessage(plansQuery.error ?? groupsQuery.error, "Could not load your training plans.")}</p>
            <button
              type="button"
              onClick={() => { void groupsQuery.refetch(); void plansQuery.refetch(); }}
              className="mt-2 font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        </div>
      ) : !assignedGroup ? (
        <div className="directory-card" role="status">
          <p className="eyebrow">NO GROUP ASSIGNED</p>
          <h2 className="mt-2 font-display text-2xl text-sage-900">You are not assigned to a group yet</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            Your trainer can add you to one of their training groups. Once you belong to a group, its training plans will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="directory-card" aria-label={`Training plans for ${assignedGroup.name}`}>
            <div className="directory-heading">
              <div>
                <p className="eyebrow">YOUR GROUP</p>
                <h2>{assignedGroup.name}</h2>
              </div>
              <span className="directory-count">{plans.length} {plans.length === 1 ? "plan" : "plans"}</span>
            </div>

            {plans.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-sage-900/20 bg-paper p-5" role="status">
                <h3 className="font-semibold text-sage-900">No training plans for your group yet</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Your trainer has not added any training plans to {assignedGroup.name} yet. New plans will appear here automatically once created.
                </p>
              </div>
            ) : (
              <ul className="directory-list">
                {plans.map((plan) => (
                  <li key={plan.id}>
                    <PlanListButton
                      plan={plan}
                      isSelected={openedPlanId === plan.id}
                      onOpen={() => setOpenedPlanId(plan.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {openedPlanId && <PlanDetailsCard planId={openedPlanId} onClose={() => setOpenedPlanId(null)} />}
        </div>
      )}
    </section>
  );
}

export function PlansPage() {
  const { member } = useAuth();

  if (member?.role === "trainer") {
    return <TrainerPlansView />;
  }

  return <MemberPlansView />;
}
