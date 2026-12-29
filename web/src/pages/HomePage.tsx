import { Link } from "react-router-dom";
import { WorkoutQueryMessage } from "../components/WorkoutQueryMessage";
import { sampleMembers } from "../data/member";
import { useAuth } from "../hooks/useAuth";
import { useWorkouts } from "../hooks/useWorkouts";

export function HomePage() {
  const query = useWorkouts();
  const { member } = useAuth();

  return (
    <div className="home-page space-y-14 py-8 sm:py-12">
      <section className="studio-hero" aria-labelledby="home-title">
        <div className="studio-hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> FITCLASS STUDIO</p>
          <h1 id="home-title" className="hero-title">Stronger,<br /><em>together.</em></h1>
          <p className="hero-description">A welcoming space for women to build strength, improve mobility and move at their own pace.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="primary-action" to="/workouts">Explore workouts <span aria-hidden="true">↗</span></Link>
            <Link className="secondary-action" to="/profile">View profile</Link>
          </div>
          {member?.role === "trainer" && (
            <p className="mt-5 text-sm text-sage-700">Trainer workspace · <Link className="font-semibold underline underline-offset-4" to="/members">Manage members</Link></p>
          )}
        </div>
        <div className="studio-art" aria-hidden="true">
          <img src="/movement-studio.svg" alt="" width="520" height="440" />
          <span className="art-caption">MOVEMENT STUDY · 01</span>
        </div>
      </section>

      <section aria-labelledby="home-workouts-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> THE COLLECTION</p>
            <h2 id="home-workouts-title" className="section-title">Find a way to move</h2>
          </div>
          <Link className="text-link" to="/workouts">All workouts <span aria-hidden="true">→</span></Link>
        </div>
        {query.isPending ? <WorkoutQueryMessage state="loading" />
          : query.isError ? <WorkoutQueryMessage state="error" onRetry={() => { void query.refetch(); }} />
          : query.data.length === 0 ? <WorkoutQueryMessage state="empty" />
          : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {query.data.map((workout, index) => (
              <Link key={workout.id} className="collection-card" to="/workouts">
                <div className={`collection-art collection-art-${index % 3}`} aria-hidden="true">
                  <span className="collection-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="collection-orbit" />
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-2xl text-sage-900">{workout.name}</h3>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-sm text-muted">{workout.durationMinutes} min · {workout.exercises.length} exercises</p>
                    <span className="card-arrow" aria-hidden="true">↗</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>}
      </section>

      <section className="community-panel" aria-labelledby="community-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> FITCLASS COMMUNITY</p>
            <h2 id="community-title" className="section-title">Moving at her own pace</h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleMembers.map((person, index) => (
            <article key={person.id} className="flex items-start gap-4">
              <span className={`member-monogram ${index % 2 ? "bg-blush-100" : "bg-sage-200"}`} aria-hidden="true">
                {person.name.split(" ").map((part) => part[0]).join("")}
              </span>
              <div>
                <h3 className="font-semibold text-sage-900">{person.name}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">{person.fitnessGoal}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
