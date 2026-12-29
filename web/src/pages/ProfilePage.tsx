import { sampleMember } from "../data/member";
import { useAuth } from "../hooks/useAuth";

export function ProfilePage() {
  const { member } = useAuth();
  const displayName = member?.name ?? sampleMember.name;
  const displayEmail = member?.email ?? sampleMember.email;
  const initials = displayName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <section className="space-y-8 py-10 sm:py-14" aria-labelledby="profile-title">
      <div>
        <p className="eyebrow"><span className="eyebrow-line" /> YOUR FITCLASS SPACE</p>
        <h1 id="profile-title" className="section-title">My profile</h1>
        <p className="mt-3 text-base leading-7 text-muted">Your personal details in the FitClass community.</p>
      </div>

      <article className="profile-card" aria-label="Member details">
        <div className="profile-cover" aria-hidden="true">
          <span className="profile-cover-rings" />
          <span className="profile-cover-label">FITCLASS · MOVEMENT STUDIO</span>
        </div>
        <div className="profile-content">
          <div className="profile-identity">
            <span className="profile-avatar" aria-hidden="true">{initials}</span>
            <div className="min-w-0">
              <p className="eyebrow">FITCLASS {member?.role.toUpperCase() ?? "MEMBER"}</p>
              <h2 className="profile-name">{displayName}</h2>
            </div>
          </div>
          <div className="profile-divider" />
          <h3 className="profile-details-title">Account details</h3>
          <dl className="profile-fields">
            <div className="profile-field">
              <dt><span className="field-symbol" aria-hidden="true">◎</span> Name</dt>
              <dd>{displayName}</dd>
            </div>
            <div className="profile-field">
              <dt><span className="field-symbol" aria-hidden="true">@</span> Email</dt>
              <dd><a href={`mailto:${displayEmail}`}>{displayEmail}</a></dd>
            </div>
            {member && (
              <div className="profile-field">
                <dt><span className="field-symbol" aria-hidden="true">◇</span> Role</dt>
                <dd className="capitalize">{member.role}</dd>
              </div>
            )}
            <div className="profile-field">
              <dt><span className="field-symbol" aria-hidden="true">✳</span> Focus</dt>
              <dd>{sampleMember.fitnessGoal}</dd>
            </div>
          </dl>
        </div>
      </article>
    </section>
  );
}
