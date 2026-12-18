import { sampleMember } from "../data/member";

export function ProfilePage() {
  return (
    <section className="profile-page" aria-labelledby="profile-title">
      <div className="profile-intro">
        <p className="eyebrow">A LITTLE ABOUT YOU</p>
        <h1 id="profile-title">Member profile</h1>
        <p className="profile-description">Your FitClass community starts with you.</p>
      </div>

      <article className="profile-card" aria-label="Sample member details">
        <div className="profile-avatar" aria-hidden="true">
          {sampleMember.name.split(" ").map((part) => part[0]).join("")}
        </div>
        <p className="profile-card-label">FITCLASS MEMBER</p>
        <h2>{sampleMember.name}</h2>
        <dl className="profile-details">
          <div>
            <dt>Name</dt>
            <dd>{sampleMember.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd><a href={`mailto:${sampleMember.email}`}>{sampleMember.email}</a></dd>
          </div>
        </dl>
      </article>
    </section>
  );
}
