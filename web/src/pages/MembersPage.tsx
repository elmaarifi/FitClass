import { useForm } from "react-hook-form";
import { ApiError } from "../api/auth";
import { useCreateMember, useMembers } from "../hooks/useMembers";

interface CreateMemberFormValues {
  name: string;
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fieldClass = "mt-2 w-full rounded-xl border bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-sage-700/30";

export function MembersPage() {
  const membersQuery = useMembers();
  const createMutation = useCreateMember();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateMemberFormValues>({
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    createMutation.reset();

    try {
      await createMutation.mutateAsync({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      reset();
    } catch (error: unknown) {
      const message = error instanceof ApiError
        ? error.message
        : "Something went wrong. Please try again.";
      setError("root", { type: "server", message });
    }
  });

  return (
    <section className="space-y-10 py-10 sm:py-14" aria-labelledby="members-title">
      <div className="max-w-2xl">
        <p className="mb-4 text-xs font-bold tracking-[0.16em] text-sage-700">TRAINER WORKSPACE</p>
        <h1 id="members-title" className="font-display text-5xl font-normal leading-[0.98] tracking-tight text-sage-900 sm:text-6xl">Members</h1>
        <p className="mt-5 text-base leading-7 text-muted">Create new member accounts and see who is part of FitClass.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <div className="rounded-3xl border border-sage-900/10 bg-paper p-6 shadow-[0_24px_70px_rgb(51_75_64_/_7%)] sm:p-8">
          <h2 className="font-display text-2xl font-normal text-sage-900">Member list</h2>
          {membersQuery.isPending ? (
            <p className="mt-6 text-sm text-muted">Loading members...</p>
          ) : membersQuery.isError ? (
            <div className="mt-6 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
              {membersQuery.error instanceof ApiError ? membersQuery.error.message : "Could not load members."}
            </div>
          ) : membersQuery.data.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No members yet. Create the first one with the form.</p>
          ) : (
            <ul className="mt-6 divide-y divide-beige">
              {membersQuery.data.map((member) => (
                <li key={member.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-sage-900">{member.name}</p>
                    <p className="truncate text-xs text-muted">{member.email}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold capitalize ${member.role === "trainer" ? "bg-blush-100 text-sage-900" : "bg-sage-200 text-sage-900"}`}>
                    {member.role}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form
          className="rounded-3xl border border-sage-900/10 bg-beige/40 p-6 sm:p-8"
          onSubmit={(event) => { void onSubmit(event); }}
          noValidate
          aria-labelledby="create-member-title"
        >
          <p className="mb-2 text-xs font-bold tracking-[0.16em] text-sage-700">NEW ACCOUNT</p>
          <h2 id="create-member-title" className="font-display text-2xl font-normal text-sage-900">Create a member</h2>
          <p className="mt-2 text-sm text-muted">New accounts are always created with the member role.</p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-sage-900" htmlFor="member-name">Name</label>
              <input
                id="member-name"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                className={`${fieldClass} ${errors.name ? "border-error" : "border-sage-900/15"}`}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "member-name-error" : undefined}
                {...register("name", { required: "Name is required" })}
              />
              {errors.name && <p id="member-name-error" className="mt-2 text-sm text-error" role="alert">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-sage-900" htmlFor="member-email">Email</label>
              <input
                id="member-email"
                type="email"
                autoComplete="email"
                placeholder="member@example.com"
                className={`${fieldClass} ${errors.email ? "border-error" : "border-sage-900/15"}`}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "member-email-error" : undefined}
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: EMAIL_PATTERN, message: "Enter a valid email address" },
                })}
              />
              {errors.email && <p id="member-email-error" className="mt-2 text-sm text-error" role="alert">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-sage-900" htmlFor="member-password">Password</label>
              <input
                id="member-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className={`${fieldClass} ${errors.password ? "border-error" : "border-sage-900/15"}`}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "member-password-error" : undefined}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 8, message: "Password must be at least 8 characters" },
                })}
              />
              {errors.password && <p id="member-password-error" className="mt-2 text-sm text-error" role="alert">{errors.password.message}</p>}
            </div>
          </div>

          {errors.root?.message && (
            <div className="mt-4 rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
              {errors.root.message}
            </div>
          )}

          {createMutation.isSuccess && (
            <div className="mt-4 rounded-xl border border-sage-700/25 bg-sage-100 px-4 py-3 text-sm text-sage-900" role="status">
              {createMutation.data.name} was added as a member.
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || createMutation.isPending}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-sage-900 px-5 py-3 text-sm font-bold text-paper transition-colors hover:bg-sage-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting || createMutation.isPending ? "Creating..." : "Create member"}
          </button>
        </form>
      </div>
    </section>
  );
}
