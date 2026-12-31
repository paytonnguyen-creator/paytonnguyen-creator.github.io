"use client";
import { useState } from "react";
import schools from "../schools.json";
import { angle, campuses } from "../strategy";
import type { Match } from "../engine";
type School = (typeof schools)[number];
const dollars = (v: number | null) =>
  v == null ? "Unavailable" : "$" + v.toLocaleString("en-US");
export function Access({
  school,
  major,
  role,
}: {
  school: School;
  major: string;
  role: Match;
}) {
  const [other, choose] = useState(
      campuses[school.name].public ? "Stanford" : "UC Berkeley",
    ),
    [prices, price] = useState<Record<string, string>>({}),
    [focus, set] = useState(major);
  const peer = schools.find((s) => s.name === other)!;
  const primary = campuses[school.name];
  function panel(s: School) {
    const a = campuses[s.name],
      [program, hint, url] = a.resource;
    const words =
      focus
        .toLowerCase()
        .match(/[a-z]{3,}/g)
        ?.filter(
          (w) =>
            ![
              "and",
              "general",
              "the",
              "for",
              "other",
              "science",
              "studies",
            ].includes(w),
        ) || [];
    const results = s.programs
      .map((p) => ({
        ...p,
        relevance: words.filter((w) => p.name.toLowerCase().includes(w)).length,
      }))
      .filter((p) => p.relevance > 0)
      .sort((a, b) => b.relevance - a.relevance || b.count - a.count)
      .slice(0, 3);
    const look = (q: string) =>
      "https://www.google.com/search?q=" +
      encodeURIComponent(
        "site:" + s.link.split("/")[2].split(".").slice(-2).join(".") + " " + q,
      );
    return (
      <section className="card">
        <span className="tag">{a.public ? "Public" : "Private nonprofit"}</span>
        <h2>{s.name}</h2>
        <div className="figures">
          {[
            ["Undergraduates", a.size?.toLocaleString()],
            ["Students per faculty member", a.ratio],
            ["In-state tuition & fees", dollars(a.resident)],
            ["Out-of-state tuition & fees", dollars(a.nonresident)],
            ["Average net price", dollars(a.net)],
          ].map(([k, v]) => (
            <div className="line" key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <p>
          {a.public
            ? "Check state residency and whether your program charges extra fees. A tuition advantage could leave more time or money for an internship."
            : "Compare grants before ruling out the published price. Ask which small seminars, labs and alumni programs are open to your major."}
        </p>
        {a.public && s.name !== "Michigan" && (
          <p>
            <a
              target="_blank"
              href="https://admission.universityofcalifornia.edu/tuition-financial-aid/types-of-aid/blue-and-gold-opportunity-plan.html"
            >
              UC Blue and Gold ↗
            </a>{" "}
            UC says most California families earning up to $100,000 receive
            grants and scholarships covering tuition. Housing and other costs
            remain.
          </p>
        )}
        {s.name === "Harvard" && (
          <p>
            <a
              href="https://college.harvard.edu/financial-aid/how-aid-works"
              target="_blank"
            >
              Harvard College ↗
            </a>{" "}
            reports meeting 100% of demonstrated need as it calculates it.
          </p>
        )}
        <a href={a.calculator} target="_blank">
          Estimate my cost ↗
        </a>
        <label>
          My annual cost after grants ($)
          <input
            type="number"
            min={0}
            placeholder="Optional · include housing"
            value={prices[s.id] ?? ""}
            onChange={(e) => price({ ...prices, [s.id]: e.target.value })}
          />
        </label>
        <h3>Related undergraduate fields</h3>
        {!focus ? (
          <p>Enter a subject above.</p>
        ) : results.length ? (
          results.map((r) => (
            <p key={r.name}>
              <b>{r.name}</b>
              <br />
              {r.count} degrees{" "}
              {r.money
                ? "· " +
                  dollars(r.money) +
                  " median pay in " +
                  r.family +
                  " five years after graduation"
                : ""}
            </p>
          ))
        ) : (
          <p>No matching reported field. Check the catalog for local names.</p>
        )}
        <a href={s.link} target="_blank">
          Check the catalog ↗
        </a>
        <div className="tint">
          <a href={url} target="_blank">
            {program} ↗
          </a>
          <p>{hint}</p>
          <b>For {role.name}</b>
          <p>
            Ask whether you could {angle(focus, role)}. Offer to show a work
            sample using {role.matched[0] || role.skills[0]}.
          </p>
        </div>
        <div className="wrap">
          <a
            href={look(focus + " " + role.name + " internship career fair")}
            target="_blank"
          >
            Find recruiting events ↗
          </a>
          <a
            href={look(focus + " research undergraduate eligibility")}
            target="_blank"
          >
            Check research access ↗
          </a>
        </div>
      </section>
    );
  }
  const delta = Number(prices[school.id]) - Number(prices[peer.id]);
  if (school.name === "UCSF")
    return (
      <section className="card">
        UCSF is a public graduate and professional campus.{" "}
        <a href={primary.resource[2]} target="_blank">
          Explore graduate options ↗
        </a>
      </section>
    );
  return (
    <>
      <section className="card">
        <h2>Public or private for your major?</h2>
        <p>
          Compare {school.name} with a school in the other sector. Enrollment
          and student–faculty ratios describe the campus. Ask departments about
          actual class sizes, major admission and access to internships.
        </p>
        <div className="split">
          <label>
            Compare with
            <select value={other} onChange={(e) => choose(e.target.value)}>
              {schools
                .filter(
                  (s) =>
                    s.name !== "UCSF" &&
                    campuses[s.name].public !== primary.public,
                )
                .map((s) => (
                  <option key={s.id}>{s.name}</option>
                ))}
            </select>
          </label>
          <label>
            Subject at both schools
            <input
              placeholder="Try Economics"
              value={focus}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        </div>
        <small>
          Federal College Scorecard snapshot. Average net price includes living
          costs after grants for eligible aid recipients. Public averages
          generally reflect resident students. Published averages are not
          individual offers. Fields match keywords in historical degree records.
        </small>
        {prices[school.id] &&
          prices[peer.id] &&
          Number(prices[school.id]) >= 0 &&
          Number(prices[peer.id]) >= 0 && (
            <div className="tint" role="status">
              {delta
                ? (delta < 0 ? school.name : peer.name) +
                  " costs " +
                  dollars(Math.abs(delta)) +
                  " less each year using your estimates. Compare that difference with travel, unpaid work and time to graduation."
                : "Your annual cost estimates are equal."}
            </div>
          )}
      </section>
      <div className="split bottom">
        {panel(school)}
        {panel(peer)}
      </div>
    </>
  );
}
