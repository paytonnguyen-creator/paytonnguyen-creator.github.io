"use client";
import { useState } from "react";
import dataset from "../strengths.json";
import { rules, modes, routes, check, verdict, Pair } from "../pathways";
import type { Match } from "../engine";
import schools from "../schools.json";
type School = (typeof schools)[number];
const stats: Record<string, (typeof dataset)["110635"]> = dataset;
export function Strengths({
  school,
  useMajor,
  select,
}: {
  school: School;
  useMajor: (s: string) => void;
  select: (s: string) => void;
}) {
  const info = stats[school.id];
  const [sort, set] = useState("Largest fields"),
    [field, pick] = useState(info?.areas[0].field);
  if (!info)
    return (
      <section className="card">
        <h2>Graduate and professional study</h2>
        <p>
          UCSF focuses on health sciences. It has no undergraduate cohort to
          compare.
        </p>
        <a href={school.link} target="_blank">
          Explore programs ↗
        </a>
      </section>
    );
  const list =
    sort === "Largest fields"
      ? info.areas
      : [...info.areas]
          .filter((a) => a.count >= 10 && a.share >= 3 && a.ratio > 1)
          .sort((a, b) => b.ratio - a.ratio);
  const peers = schools
    .flatMap((s) => {
      const a = stats[s.id]?.areas.find((v) => v.field === field);
      return a ? [{ s, a }] : [];
    })
    .sort((a, b) => b.a.share - a.a.share);
  return (
    <div className="split">
      <section className="card">
        <h2>Undergraduate strengths</h2>
        <p>
          {info.total.toLocaleString("en-US")} primary bachelor’s degrees at{" "}
          {school.name} in 2023–24. Large fields show scale. Concentration shows
          which fields account for an unusually large share of degrees.
        </p>
        <div className="wrap">
          {["Largest fields", "Above US share"].map((x) => (
            <button key={x} aria-pressed={sort === x} onClick={() => set(x)}>
              {x}
            </button>
          ))}
        </div>
        {sort !== "Largest fields" && (
          <p>
            At least 10 degrees and 3% of campus awards. Sorted by campus share
            divided by US share.
          </p>
        )}
        {list.slice(0, 6).map((a) => (
          <div key={a.field} className="area">
            <b>{a.field}</b>
            <progress value={a.share} max={100} />
            <small>
              {a.count} degrees · {a.share.toFixed(1)}% here vs{" "}
              {a.baseline.toFixed(2)}% US · {a.ratio.toFixed(1)}×
            </small>
            <p>Largest reported field within this group: {a.sample}</p>
            <div className="wrap">
              <button onClick={() => useMajor(a.sample)}>
                Explore pairings
              </button>
              <button onClick={() => pick(a.field)}>Compare field</button>
            </div>
          </div>
        ))}
      </section>
      <section className="card">
        <h2>Where is this field concentrated?</h2>
        <label>
          Undergraduate field
          <select value={field} onChange={(e) => pick(e.target.value)}>
            {[
              ...new Set(
                Object.values(stats).flatMap((s) =>
                  s.areas.map((a) => a.field),
                ),
              ),
            ]
              .sort()
              .map((x) => (
                <option key={x}>{x}</option>
              ))}
          </select>
        </label>
        <p>
          Ranked by share of bachelor’s degrees among listed schools reporting
          this field. Selecting a campus resets your draft subjects and courses.
        </p>
        <details>
          <summary>How to read these numbers</summary>
          <p>
            IPEDS reports 1,959,325 primary bachelor’s awards in the 50 states
            and DC in this dataset. The same two-digit federal categories are
            used for each campus. These figures describe degree mix. They do not
            measure teaching quality, recruiter preference or the likelihood of
            getting hired.
          </p>
          <a href="https://nces.ed.gov/ipeds/datacenter/data/C2024_A.zip">
            Download IPEDS source
          </a>
        </details>
        {peers.map(({ s, a }, i) => (
          <button
            key={s.id}
            className="peer"
            aria-pressed={s.id === school.id}
            onClick={() => {
              if (s.id !== school.id) select(s.id);
            }}
          >
            <span>
              {i + 1}. {s.name}
            </span>
            <span>
              {a.count} · {a.share.toFixed(1)}%
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}
type Draft = Pair & { major: string; minor: string };
export function Combinations({
  school,
  plan,
  role,
  names,
  change,
  review,
  fieldFor,
}: {
  school: School;
  plan: Draft;
  role: Match;
  names: string[];
  change: (p: Partial<Draft>) => void;
  review: () => void;
  fieldFor: (n: string) => string;
}) {
  const n = school.name,
    mode = plan.mode || modes[0],
    index = modes.indexOf(mode),
    second = index === 0 ? plan.minor : plan.second || "";
  const refs = rules[n] || [],
    rule = check(n, mode, plan.minor);
  const search = (term: string) =>
    "https://www.google.com/search?q=" +
    encodeURIComponent(
      "site:" +
        school.link.split("/")[2].split(".").slice(-2).join(".") +
        " " +
        term,
    );
  const normalize = (v: string) =>
    v
      .toLowerCase()
      .replace(/, general$/, "")
      .trim();
  const duplicate =
    index !== 3 && !!second && normalize(second) === normalize(plan.major);
  const options = (index === 0 ? school.minor : names).filter(
    (x) => normalize(x) !== normalize(plan.major),
  );
  const suggestions = [...options].sort((a, b) => score(b) - score(a));
  function score(x: string) {
    const f = fieldFor(x);
    return (
      (role.fields.includes(f) ? 2 : 0) +
      (f !== "Other" && f !== fieldFor(plan.major) ? 1 : 0)
    );
  }
  function setSecond(v: string) {
    change(index === 0 ? { minor: v } : { second: v });
  }
  return (
    <div className="split">
      <section className="card">
        <small>{role.name.toUpperCase()}</small>
        <h2>Compare degree paths</h2>
        <p>
          These are planning ideas. A listed subject or a favorable credit check
          does not establish admission or approval.
        </p>
        <div className="wrap">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={index === i}
              onClick={() => {
                if (i !== index)
                  change({
                    mode: m,
                    second: "",
                    minor: "",
                    major: index === 3 || i === 3 ? "" : plan.major,
                  });
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <p>
          {
            [
              "Keep a primary major and add a smaller credential. It may be called a certificate or secondary field.",
              "Complete two major curricula within one degree where permitted. Check each department’s rules.",
              "Pursue two degrees through an eligible cross-school or dual-degree route. Confirm both admissions processes and credit minimums.",
              "Look for an established integrated program. Two subjects in one program can lead to a single credential.",
            ][index]
          }
        </p>
        <label>
          {index === 3 ? "Joint program title" : "Primary major"}
          <input
            list="choices"
            placeholder="Search or enter the catalog name"
            value={plan.major}
            onChange={(e) => change({ major: e.target.value })}
          />
        </label>
        <datalist id="choices">
          {names.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </datalist>
        {index !== 3 && (
          <>
            <label>
              {
                [
                  "Minor or certificate",
                  "Second major",
                  "Second degree program",
                ][index]
              }
              <input
                list="secondary"
                value={second}
                onChange={(e) => setSecond(e.target.value)}
                placeholder="Search or type a program"
              />
            </label>
            <datalist id="secondary">
              {options.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </datalist>
            <h3>Related fields to investigate</h3>
            <p>
              Suggestions favor fields associated with {role.name}, then
              different academic backgrounds. Check exact titles in the catalog.
            </p>
            <div className="wrap">
              {suggestions.slice(0, 5).map((x) => (
                <button
                  key={x}
                  aria-pressed={x === second}
                  onClick={() => setSecond(x)}
                >
                  {x}
                </button>
              ))}
            </div>
          </>
        )}
        {duplicate && <p role="alert">Choose two different subjects.</p>}
        {rule && (
          <label>
            {rule.label}
            <input
              type="number"
              placeholder={
                "Enter count · " + (rule.min ? "min " : "max ") + rule.limit
              }
              min={0}
              value={plan.measure ?? ""}
              onChange={(e) => change({ measure: e.target.value })}
            />
          </label>
        )}
        <p aria-live="polite">{verdict(n, plan)}</p>
        <div className="tint">
          <b>Test the idea before declaring</b>
          <p>
            {role.task}. Try applying {second || plan.major || "your field"} to
            the project and check whether it builds{" "}
            {role.gaps[0] || role.skills[0]}.
          </p>
          <a
            target="_blank"
            href={search(
              [
                plan.major,
                second,
                mode,
                "requirements overlap restrictions",
              ].join(" "),
            )}
          >
            Find campus rules ↗
          </a>
        </div>
        <button
          className="primary"
          disabled={
            !plan.major.trim() || duplicate || (index !== 3 && !second.trim())
          }
          onClick={review}
        >
          Review draft plan →
        </button>
        <p>
          <small>Changes stay in your draft until you save the plan.</small>
        </p>
      </section>
      <section className="card">
        <h2>{n} pathways</h2>
        {(routes[n] || []).map(([k, a, b, why]) => (
          <div key={a} className="area">
            <small>{modes[+k]} · Explore</small>
            <h3>
              {a}
              {b ? " + " + b : ""}
            </h3>
            <p>{why}</p>
            <button
              onClick={() =>
                change({
                  mode: modes[+k],
                  major: a,
                  minor: k === "0" ? b : "",
                  second: k === "0" ? "" : b,
                })
              }
            >
              Try this route
            </button>
          </div>
        ))}
        <h3>Official guidance</h3>
        {!refs.length && (
          <p>
            School-specific restrictions have not been verified here. Check the
            catalog and ask both departments about overlap and admission before
            committing.
          </p>
        )}
        {refs.map((r) => (
          <div className="area" key={r.url}>
            <a target="_blank" href={r.url}>
              {r.label} ↗
            </a>
            <p>{r.note}</p>
          </div>
        ))}
        <a target="_blank" href={school.link}>
          Open the campus catalog ↗
        </a>
      </section>
    </div>
  );
}
