import { Link } from "react-router-dom";
import { WorkoutQueryMessage } from "../components/WorkoutQueryMessage";
import { sampleMembers } from "../data/member";
import { useAuth } from "../hooks/useAuth";
import { useWorkouts } from "../hooks/useWorkouts";

export function HomePage() {
  const query = useWorkouts();
  const { member } = useAuth();

  return (
    <div className="space-y-12 py-10 sm:py-14">
      <section className="grid items-center gap-8 rounded-[2rem] border border-sage-900/10 bg-gradient-to-br from-sage-100 via-cream to-blush-100 p-6 shadow-[0_24px_70px_rgb(51_75_64_/_7%)] sm:p-10 md:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.7fr)] md:p-14" aria-labelledby="home-title">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs font-bold tracking-[0.16em] text-sage-700">YOUR SPACE TO MOVE</p>
          <h1 id="home-title" className="font-display text-5xl font-normal leading-[0.98] tracking-tight text-sage-900 sm:text-6xl lg:text-7xl">Stronger, together.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted">
            FitClass brings women and trainers together to make movement feel supportive,
            steady, and part of everyday life.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-900 px-5 py-3 text-sm font-bold text-paper no-underline transition-colors hover:bg-sage-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 focus-visible:ring-offset-2" to="/workouts">Explore workouts</Link>
            <Link className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-900/20 bg-paper/60 px-5 py-3 text-sm font-bold text-sage-900 no-underline transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-700 focus-visible:ring-offset-2" to="/profile">View profile</Link>
          </div>
          {member?.role === "trainer" && (
            <p className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-sage-900/10 bg-paper/80 px-4 py-2 text-xs font-semibold text-sage-900">
              <span className="rounded-full bg-blush-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider">Trainer space</span>
              Create members and manage your accounts from <Link className="underline decoration-sage-700/40 underline-offset-4 hover:text-sage-700" to="/members">Members</Link>.
            </p>
          )}
          {member?.role === "member" && (
            <p className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-sage-900/10 bg-paper/80 px-4 py-2 text-xs font-semibold text-sage-900">
              <span className="rounded-full bg-sage-200 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider">Member space</span>
              Explore your workouts and keep your profile up to date.
            </p>
          )}
        </div>

        <aside className="rounded-3xl border border-sage-900/10 bg-paper p-7 shadow-[0_18px_50px_rgb(51_75_64_/_7%)]" aria-label="FitClass community message">
          <span className="inline-block text-4xl leading-none text-blush-300" aria-hidden="true">✳</span>
          <p className="mt-6 text-[0.68rem] font-bold tracking-[0.13em] text-sage-700">MOVE AT YOUR OWN PACE</p>
          <p className="mt-3 font-display text-2xl leading-snug text-sage-900">Small steps count. Your community is here for every one.</p>
        </aside>
      </section>

      <section aria-labelledby="home-workouts-title">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.14em] text-sage-700">A LITTLE INSPIRATION</p>
            <h2 id="home-workouts-title" className="font-display text-3xl font-normal text-sage-900">Find a way to move</h2>
          </div>
          <Link className="hidden text-sm font-semibold text-sage-700 underline decoration-sage-700/30 underline-offset-4 hover:text-sage-900 sm:inline" to="/workouts">All workouts</Link>
        </div>
        {query.isPending ? <WorkoutQueryMessage state="loading" />
          : query.isError ? <WorkoutQueryMessage state="error" onRetry={() => { void query.refetch(); }} />
          : query.data.length === 0 ? <WorkoutQueryMessage state="empty" />
          : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {query.data.map((workout) => (
            <Link key={workout.id} className="group rounded-2xl border border-sage-900/10 bg-paper p-5 no-underline shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg" to="/workouts">
              <h3 className="mt-3 font-display text-2xl text-sage-900">{workout.name}</h3>
              <p className="mt-5 text-xs font-semibold text-sage-700">{workout.durationMinutes} min <span aria-hidden="true">·</span> {workout.exercises.length} exercises</p>
            </Link>
          ))}
        </div>}
      </section>

      <section aria-labelledby="community-title">
        <div className="mb-5">
          <p className="mb-2 text-xs font-bold tracking-[0.14em] text-sage-700">FITCLASS COMMUNITY</p>
          <h2 id="community-title" className="font-display text-3xl font-normal text-sage-900">Moving at her own pace</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleMembers.map((member, index) => (
            <article key={member.id} className="flex items-start gap-4 rounded-2xl border border-sage-900/10 bg-paper p-5">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full font-display text-sm text-sage-900 ${index === 1 ? "bg-blush-100" : "bg-sage-200"}`} aria-hidden="true">
                {member.name.split(" ").map((part) => part[0]).join("")}
              </span>
              <div>
                <h3 className="font-semibold text-sage-900">{member.name}</h3>
                <p className="mt-1 text-sm leading-5 text-muted">{member.fitnessGoal}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
