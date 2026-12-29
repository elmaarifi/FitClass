import { sampleMember } from "../data/member";
import { useAuth } from "../hooks/useAuth";

export function ProfilePage() {
  const { member } = useAuth();
  const displayName = member?.name ?? sampleMember.name;
  const displayEmail = member?.email ?? sampleMember.email;

  return (
    <section className="grid items-start gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(20rem,1fr)] lg:items-center lg:gap-16" aria-labelledby="profile-title">
      <div className="max-w-xl">
        <p className="mb-4 text-xs font-bold tracking-[0.16em] text-sage-700">A LITTLE ABOUT YOU</p>
        <h1 id="profile-title" className="font-display text-5xl font-normal leading-[0.98] tracking-tight text-sage-900 sm:text-6xl">Member profile</h1>
        <p className="mt-5 text-base leading-7 text-muted">
          {member
            ? "You are signed in to FitClass. These are the member details from your account."
            : "Your FitClass community starts with you. This sample profile uses local demonstration data."}
        </p>
      </div>

      <article className="rounded-3xl border border-sage-900/10 bg-paper p-6 shadow-[0_24px_70px_rgb(51_75_64_/_8%)] sm:p-9" aria-label="Member details">
        <div className="grid size-14 place-items-center rounded-full border-4 border-paper bg-sage-200 font-display text-base text-sage-900" aria-hidden="true">
          {displayName.split(" ").map((part) => part[0]).join("")}
        </div>
        <p className="mt-6 text-[0.67rem] font-bold tracking-[0.13em] text-sage-700">FITCLASS {member ? member.role.toUpperCase() : "MEMBER"}</p>
        <h2 className="mt-2 font-display text-3xl font-normal tracking-tight text-sage-900">{displayName}</h2>
        <dl className="mt-6 border-t border-beige">
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-beige py-4">
            <dt className="text-sm text-muted">Name</dt>
            <dd className="m-0 text-sm text-sage-900">{displayName}</dd>
          </div>
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-beige py-4">
            <dt className="text-sm text-muted">Email</dt>
            <dd className="m-0 min-w-0 break-all text-sm text-sage-900"><a className="underline decoration-sage-700/30 underline-offset-4 hover:decoration-sage-700" href={`mailto:${displayEmail}`}>{displayEmail}</a></dd>
          </div>
          {member && (
            <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b border-beige py-4">
              <dt className="text-sm text-muted">Role</dt>
              <dd className="m-0 text-sm capitalize text-sage-900">{member.role}</dd>
            </div>
          )}
          <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 py-4">
            <dt className="text-sm text-muted">Focus</dt>
            <dd className="m-0 text-sm leading-6 text-sage-900">{sampleMember.fitnessGoal}</dd>
          </div>
        </dl>
      </article>
    </section>
  );
}
