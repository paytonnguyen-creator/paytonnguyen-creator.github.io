import { useState } from "react";
import catalog from "../berkeley.json";
import { matches } from "../catalog";
import { Match } from "../engine";
import { angle } from "../strategy";
import "./cal.css";

const base = "https://undergraduate.catalog.berkeley.edu/programs/";
const maps = "https://discovery.berkeley.edu/students/major-maps/";
const list = catalog.map((c) => ({
  ...c,
  title:
    c.name === "Chemistry" && c.kind !== "Minor"
      ? c.name + (c.kind.endsWith("Arts") ? " (BA)" : " (BS)")
      : c.name,
}));
export const majors = list
  .filter((c) => c.kind !== "Minor")
  .map((c) => c.title);
export const minors = list
  .filter((c) => c.kind === "Minor")
  .map((c) => c.title);
function find(name: string, minor = false) {
  return list.find(
    (c) =>
      (c.kind === "Minor") === minor &&
      c.title.toLowerCase() === name.trim().toLowerCase(),
  );
}
export function Directory({
  q,
  select,
  add,
}: {
  q: string;
  select: (x: string) => void;
  add: (x: string) => void;
}) {
  const [type, set] = useState("Major"),
    [limit, more] = useState(12);
  const items = list.filter(
    (c) =>
      (type === "Minor") === (c.kind === "Minor") &&
      (matches(c.name, q) ||
        c.jobs?.some((j) => j.toLowerCase().includes(q.trim().toLowerCase()))),
  );
  return (
    <div className="cal">
      <div className="wrap">
        {["Major", "Minor"].map((t) => (
          <button
            key={t}
            aria-pressed={type === t}
            onClick={() => {
              set(t);
              more(12);
            }}
          >
            {t === "Major" ? "Majors" : "Minors"} ·{" "}
            {t === "Major" ? majors.length : minors.length}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {items.length} results ·{" "}
        <a href={base + "?page=1&pq="} target="_blank">
          Berkeley catalog ↗
        </a>
      </p>
      {!items.length && (
        <p>
          Try a shorter name or switch program type. Job searches cover majors
          with published examples.
        </p>
      )}
      {items.slice(0, limit).map((c) => (
        <div key={c.id} className="calrow">
          <div>
            <button
              onClick={() =>
                c.kind === "Minor" ? add(c.title) : select(c.title)
              }
            >
              {c.title}
            </button>
            <small>
              {c.kind} ·{" "}
              {c.kind === "Minor" ? "Add to profile" : "Choose major"}
            </small>
            {c.jobs && (
              <small>
                {c.jobs
                  .filter((j) => q && j.toLowerCase().includes(q.toLowerCase()))
                  .join(" · ") || c.jobs.slice(0, 3).join(" · ")}
              </small>
            )}
          </div>
          <a
            href={base + c.id}
            target="_blank"
            aria-label={"Catalog for " + c.title}
          >
            Catalog ↗
          </a>
        </div>
      ))}
      {items.length > limit && (
        <button onClick={() => more(limit + 12)}>Show more</button>
      )}
      <p>
        Titles and types checked against all 239 program pages in the 2026–27
        catalog. Job titles come from Berkeley Major Maps. Check prerequisites,
        restrictions and overlap rules before declaring a combination.
      </p>
    </div>
  );
}
const related: [RegExp, string][] = [
  [/consultant|consulting/i, "Strategy Consulting"],
  [/business analyst|data analyst/i, "Business Analytics"],
  [/financial analyst/i, "Corporate Finance"],
  [/data scientist/i, "Data Science"],
  [/investment banking/i, "Investment Banking"],
  [/product manager/i, "Product Management"],
  [/software engineer/i, "Software Engineering"],
  [/market research/i, "Market Research"],
  [/solutions engineer/i, "Solutions Engineering"],
  [/data engineer/i, "Data Engineering"],
  [/machine learning engineer/i, "Machine Learning Engineering"],
];
export function calText(major: string, partner: string, r: Match) {
  const c = find(major);
  if (!c) return [];
  const idea =
    major === "Environmental Economics and Policy"
      ? "compare supplier costs under two carbon prices and explain when the cheaper option changes"
      : major === "Applied Mathematics" && r.name === "Cybersecurity Analyst"
        ? "compare false-alarm rates across alert thresholds and explain the trade-off for a monitoring team"
        : angle(major, r);
  return [
    "I’m exploring " +
      r.name +
      " through " +
      major +
      (partner ? " and " + partner : "") +
      ". I want to " +
      idea +
      ".",
    "Practice " +
      (r.gaps[0] || r.skills[0]) +
      " with a work sample. " +
      r.task +
      ". Show one decision, your method and a limitation.",
    base + c.id,
    ...(c.slug && c.jobs
      ? [
          "Berkeley alumni examples (no placement rate) — " + c.jobs.join(", "),
          maps + c.slug,
        ]
      : []),
  ];
}
export function CalAdvice({
  major,
  minor,
  second,
  r,
  target,
}: {
  major: string;
  minor: string;
  second?: string;
  r: Match;
  target: (s: string) => void;
}) {
  const [copied, copy] = useState(false);
  const c = find(major),
    other = second || minor,
    extra = find(other, !second);
  const text = calText(major, other, r);
  const paths = related
    .filter(([re]) => c?.jobs?.some((j) => re.test(j)))
    .slice(0, 4);
  return (
    <div className="cal advice">
      {other && (
        <p>
          {extra ? (
            <a target="_blank" href={base + extra.id}>
              {other} · {extra.kind} ↗
            </a>
          ) : (
            "Check the secondary program title in the catalog."
          )}{" "}
          {extra && "Confirm the pairing with your college."}
        </p>
      )}
      {!c ? (
        <p>
          {major
            ? "No exact major match. Pick a catalog entry to see its career examples."
            : "Choose a Berkeley major to see career examples and a pitch."}
        </p>
      ) : (
        <>
          <a href={base + c.id} target="_blank">
            {c.title} · {c.kind} ↗
          </a>
          {c.jobs && c.slug ? (
            <>
              <h3>Where alumni have worked</h3>
              <p>{c.jobs.slice(0, 5).join(" · ")}</p>
              <details>
                <summary>All {c.jobs.length} job examples</summary>
                <p>{c.jobs.join(" · ")}</p>
              </details>
              <p>
                <a target="_blank" href={maps + c.slug}>
                  Berkeley Major Map ↗
                </a>{" "}
                · Examples only. No placement rates or outcomes attributed to a
                minor.
              </p>
              {paths.length > 0 && (
                <>
                  <b>Explore a related career</b>
                  <div className="wrap">
                    {paths.map(([, title]) => (
                      <button
                        key={title}
                        aria-pressed={title === r.name}
                        onClick={() => target(title)}
                      >
                        {title}
                      </button>
                    ))}
                  </div>
                  <small>Suggested matches to the job titles above.</small>
                </>
              )}
            </>
          ) : (
            <p>No matched alumni job list in this snapshot.</p>
          )}
          <a
            href="https://career.berkeley.edu/start-exploring/where-do-cal-grads-go/"
            target="_blank"
          >
            Check first destinations by major ↗
          </a>
          <h3>Your interview opener</h3>
          <p>{text[0]}</p>
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text[0]);
                copy(true);
                setTimeout(() => copy(false), 1800);
              } catch {
                window.prompt("Copy your opener", text[0]);
              }
            }}
          >
            {copied ? "Copied" : "Copy opener"}
          </button>
          <h3>{r.gaps.length ? "Close a skill gap" : "Demonstrate a skill"}</h3>
          <p>{text[1]}</p>
          <small>
            After you finish, replace “I want to” with what you tested, what
            changed and how you measured it.
          </small>
        </>
      )}
    </div>
  );
}
