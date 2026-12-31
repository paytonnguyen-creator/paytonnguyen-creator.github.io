import { Match } from "../engine";
import { evidence, approach } from "../catalog";
import { angle, campuses } from "../strategy";
export function Proof({
  r,
  major,
  partner,
  school,
}: {
  r: Match;
  major: string;
  partner?: string;
  school?: string;
}) {
  const ref = evidence[r.name],
    resource = school && campuses[school]?.resource;
  return (
    <div className="proof">
      <h3>Why this path?</h3>
      <p>
        {r.matched.length
          ? "Your reported skills match " +
            r.matched.length +
            " of four requirements here (" +
            r.matched.join(", ") +
            ")."
          : "You have no recorded skill matches yet. Start with a small exercise."}{" "}
        {r.work.length
          ? "Your " +
            r.work.join(" and ") +
            " experience is relevant to this profile."
          : ""}
      </p>
      <div className="sourceTask">
        <small>O*NET · Related occupation</small>
        <h3>
          <a
            target="_blank"
            rel="noreferrer"
            href={"https://www.onetonline.org/link/summary/" + ref.code}
          >
            {ref.title} ↗
          </a>
        </h3>
        <q>{ref.task}</q>
      </div>
      <h3>Make the connection</h3>
      <p>
        {major && major !== "Other" ? "With " + major + ", try to " : "Try to "}
        {angle(major, r)}.{" "}
        {partner
          ? "Before adding " +
            partner +
            ", identify a course that teaches " +
            (r.gaps[0] || r.skills[0]) +
            " and compare the extra credits with a single elective."
          : ""}
      </p>
      {resource && (
        <p>
          <a target="_blank" href={resource[2]}>
            {resource[0]} ↗
          </a>{" "}
          · {resource[1]}
        </p>
      )}
      <details>
        <summary>Test the recommendation</summary>
        {approach(r).map(([title, text]) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
        <p>
          If employers ask for different skills, or the work itself doesn’t
          interest you, compare an adjacent role before changing your major.
        </p>
      </details>
      <p>
        <small>
          Task from{" "}
          <a href="https://www.onetcenter.org/database.html" target="_blank">
            O*NET 30.1
          </a>
          , U.S. Department of Labor,{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
          >
            CC BY 4.0
          </a>
          . Role pairings and scores are Career Signal estimates. They do not
          predict hiring.
        </small>
      </p>
    </div>
  );
}
