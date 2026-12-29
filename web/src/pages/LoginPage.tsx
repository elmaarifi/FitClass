import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/auth";
import { useAuth } from "../hooks/useAuth";

interface LoginFormValues {
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClass = "mt-2 w-full rounded-xl border bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted/70 transition-colors focus:outline-none focus:ring-2 focus:ring-sage-700/30";

export function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  if (token) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    clearErrors("root");

    try {
      await login(values.email, values.password);
      const state = location.state as { from?: unknown } | null;
      const destination = typeof state?.from === "string" && state.from.startsWith("/") && !state.from.startsWith("//")
        ? state.from
        : "/";
      navigate(destination, { replace: true });
    } catch (error: unknown) {
      const message = error instanceof ApiError
        ? error.message
        : "Something went wrong. Please try again.";
      setError("root", { type: "server", message });
    }
  });

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-4 py-10 font-body text-ink sm:px-6">
      <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-sage-100/80 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 size-96 rounded-full bg-blush-100/80 blur-3xl" aria-hidden="true" />

      <div className="relative grid w-full max-w-4xl overflow-hidden rounded-[2rem] border border-sage-900/10 bg-paper shadow-[0_28px_80px_rgb(51_75_64_/_10%)] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="flex flex-col justify-between bg-gradient-to-br from-sage-900 via-sage-700 to-sage-900 p-8 text-paper sm:p-11">
          <Link className="inline-flex w-fit items-center gap-3 text-xl font-bold tracking-tight text-paper no-underline" to="/login">
            <span className="grid size-9 place-items-center rounded-full bg-paper font-display text-lg italic text-sage-900" aria-hidden="true">F</span>
            <span>FitClass</span>
          </Link>

          <div className="my-8">
            <img src="/movement-studio.svg" alt="" width="520" height="440" className="mx-auto mb-5 w-full max-w-64" />
            <p className="text-[0.68rem] font-bold tracking-[0.16em] text-sage-200">FITCLASS MOVEMENT STUDIO</p>
            <h1 className="mt-3 font-display text-4xl font-normal leading-tight sm:text-5xl">Stronger, together.</h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-sage-100/90">
              Sign in to follow your workouts, stay connected with your group, and move at your own pace.
            </p>
          </div>

          <p className="text-xs tracking-wide text-sage-200/90">A supportive space to move, every day.</p>
        </section>

        <section className="bg-paper p-8 sm:p-11" aria-labelledby="login-title">
          <div className="max-w-sm">
            <p className="mb-3 text-xs font-bold tracking-[0.16em] text-sage-700">WELCOME BACK</p>
            <h2 id="login-title" className="font-display text-3xl font-normal tracking-tight text-sage-900 sm:text-4xl">Sign in</h2>
            <p className="mt-3 text-sm leading-6 text-muted">Enter your email and password to continue to FitClass.</p>

            <form className="mt-8 space-y-5" onSubmit={(event) => { void onSubmit(event); }} noValidate>
              <div>
                <label className="block text-sm font-semibold text-sage-900" htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`${fieldClass} ${errors.email ? "border-error" : "border-sage-900/15"}`}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: EMAIL_PATTERN, message: "Enter a valid email address" },
                  })}
                />
                {errors.email && <p id="login-email-error" className="mt-2 text-sm text-error" role="alert">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-sage-900" htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Your password"
                  className={`${fieldClass} ${errors.password ? "border-error" : "border-sage-900/15"}`}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  {...register("password", { required: "Password is required" })}
                />
                {errors.password && <p id="login-password-error" className="mt-2 text-sm text-error" role="alert">{errors.password.message}</p>}
              </div>

              {errors.root?.message && (
                <div className="rounded-xl border border-error/25 bg-blush-100 px-4 py-3 text-sm text-error" role="alert">
                  {errors.root.message}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-sage-900 px-5 py-3 text-sm font-bold text-paper transition-colors hover:bg-sage-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting && <span className="size-4 animate-spin rounded-full border-2 border-paper/40 border-t-paper" aria-hidden="true" />}
                {isSubmitting ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="mt-8 rounded-2xl border border-sage-900/10 bg-beige/60 px-4 py-3 text-xs leading-5 text-muted">
              Local development: use the demo account documented in <code className="font-semibold text-sage-900">README.md</code>.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
