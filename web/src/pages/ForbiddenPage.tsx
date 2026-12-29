import { Link } from "react-router-dom";

export function ForbiddenPage() {
  return (
    <section className="mx-auto max-w-xl py-16 sm:py-24" aria-labelledby="forbidden-title">
      <div className="rounded-3xl border border-sage-900/10 bg-paper p-8 shadow-[0_24px_70px_rgb(51_75_64_/_7%)] sm:p-12">
        <span className="inline-block text-4xl leading-none text-blush-300" aria-hidden="true">✳</span>
        <p className="mt-6 text-xs font-bold tracking-[0.16em] text-sage-700">403 · FORBIDDEN</p>
        <h1 id="forbidden-title" className="mt-3 font-display text-4xl font-normal text-sage-900">Not available for your role</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          You are signed in as a member. This screen is reserved for trainers, and your account does not have access to it.
        </p>
        <Link
          className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full bg-sage-900 px-5 py-3 text-sm font-bold text-paper no-underline transition-colors hover:bg-sage-700"
          to="/"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
