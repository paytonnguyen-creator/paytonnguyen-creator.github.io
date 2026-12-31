"use client";
import Sky from "./Sky";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChartNoAxesColumnIncreasing,
  ChevronRight,
  GraduationCap,
  Pencil,
  Search,
  SlidersHorizontal,
  MessageCircle,
  Check,
  RotateCcw,
} from "lucide-react";
import { Profile, sample } from "../engine";
import {
  factors,
  standard,
  weighted,
  valid,
  readiness,
  Result,
} from "../scoring";
import { Advisor, Editor, Exposure, Modal, useProfile } from "./shared";
import Campus from "./Campus";
import { Proof } from "./Proof";
import { approach, identity } from "../catalog";
import { impact } from "../insight";
const sections = ["Rankings", "Compare", "Roadmap", "Methodology"];
type Store = {
  weights: number[];
  book: string[];
  progress: Record<string, number[]>;
  events: Record<string, number>;
  days: string[];
  goal: string;
};
const empty: Store = {
  weights: standard,
  book: [],
  progress: {},
  events: {},
  days: [],
  goal: "",
};
function read(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem("signal-2") || "null");
    if (
      raw &&
      valid(raw.weights) &&
      Array.isArray(raw.book) &&
      Array.isArray(raw.days) &&
      raw.events &&
      raw.progress
    )
      return raw;
    const old = JSON.parse(localStorage.getItem("book") || "[]");
    return { ...empty, book: Array.isArray(old) ? old : [] };
  } catch {
    return empty;
  }
}
function Chart({ r }: { r: Result }) {
  return (
    <div className="components">
      {factors.map((name, i) => (
        <div key={name}>
          <div className="line">
            <span>{name}</span>
            <b>{r.contributions[i].toFixed(1)} pts</b>
          </div>
          <div className="track">
            <span style={{ width: r.contributions[i] + "%" }} />
          </div>
          <small>
            {
              [
                r.matched.join(", ") || "No skill overlap",
                r.work.join(", ") || "No matching experience",
                r.parts[2]
                  ? "Aligned academic field"
                  : "Adjacent fields: " + r.fields.join(", "),
                r.parts[3] ? "Matches your goal" : r.goals.join(" or "),
              ][i]
            }
          </small>
        </div>
      ))}
    </div>
  );
}
function Delta({ r }: { r: Result }) {
  return (
    <span
      className={r.delta > 0 ? "gain" : r.delta < 0 ? "loss" : "steady"}
      title={"Default rank " + r.defaultRank}
    >
      {r.delta === 0 ? "—" : (r.delta > 0 ? "↑ " : "↓ ") + Math.abs(r.delta)}
    </span>
  );
}
export default function Home() {
  const { p, save, saved } = useProfile("signal-v1");
  const [db, set] = useState<Store>(empty),
    [ready, started] = useState(false),
    [writeError, warn] = useState(false);
  const [tab, go] = useState("Rankings"),
    [panel, open] = useState(""),
    [name, choose] = useState(""),
    [second, other] = useState(""),
    [query, search] = useState(""),
    [group, filter] = useState(""),
    [only, toggle] = useState(false),
    [count, more] = useState(8),
    [campus, visit] = useState(false);
  useEffect(() => {
    const d = read(),
      today = new Date().toISOString().slice(0, 10);
    set({
      ...d,
      days: [...new Set([...d.days, today])],
      events: { ...d.events, visits: (d.events.visits || 0) + 1 },
    });
    started(true);
    const sync = () => {
      const t = location.hash.slice(1);
      go(sections.includes(t) ? t : "Rankings");
      visit(t === "school");
      open("");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("signal-2", JSON.stringify(db));
      } catch {
        warn(true);
      }
  }, [db, ready]);
  const w = db.weights,
    total = w.reduce((a, b) => a + b, 0),
    list = weighted(p, w);
  const top = list[0],
    a = list.find((x) => x.name === name) || top,
    b =
      list.find((x) => x.name === second && x !== a) ||
      list.find((x) => x !== a)!;
  const plan = list.find((x) => x.name === db.goal) || a;
  const matches = list.filter(
    (x) =>
      (!only || db.book.includes(x.name)) &&
      (!group || x.group === group) &&
      [
        x.name,
        x.group,
        ...x.fields,
        ...x.skills,
        ...x.experience,
        ...x.goals,
        impact(x).label,
        impact(x).routine,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function record(event: string, patch: Partial<Store> = {}) {
    set((prev) => {
      const events = { ...prev.events, [event]: (prev.events[event] || 0) + 1 };
      if (saved && ["bookmarks", "comparisons", "milestones"].includes(event))
        events.activation = 1;
      return { ...prev, ...patch, events };
    });
  }
  function updateProfile(v: Profile) {
    save(v);
    record("profileSaves");
  }
  function navigate(t: string) {
    open("");
    visit(t === "school");
    if (t !== "school") go(t);
    location.hash = t;
    window.scrollTo(0, 0);
    if (t === "Compare") record("comparisons");
    if (t === "school") record("campusVisits");
  }
  function details(r: Result) {
    choose(r.name);
    open("detail");
    record("details");
  }
  function bookmark(r: Result) {
    const on = db.book.includes(r.name);
    record(on ? "removals" : "bookmarks", {
      book: on ? db.book.filter((k) => k !== r.name) : [...db.book, r.name],
    });
  }
  const close = () => open("");
  const base = saved
    ? p
    : {
        ...sample,
        skills: [],
        experience: [],
        field: "Other",
        major: undefined,
      };
  if (campus)
    return (
      <main>
        <Campus
          p={base}
          save={updateProfile}
          edit={() => open("edit")}
          exit={() => navigate("Rankings")}
          weights={w}
        />
        {panel === "edit" && (
          <Editor p={base} save={updateProfile} close={close} />
        )}
      </main>
    );
  function selectRole(r: Result, index: number) {
    return (
      <select
        value={r.name}
        aria-label={["First career", "Second career", "Roadmap career"][index]}
        onChange={(e) => {
          const v = e.target.value;
          if (index === 2) {
            record("plans", { goal: v });
            return;
          }
          if (!index) {
            if (v === b.name) other(a.name);
            choose(v);
          } else other(v);
          record("comparisons");
        }}
      >
        {list
          .filter((x) => index !== 1 || x !== a)
          .map((x) => (
            <option key={x.name}>{x.name}</option>
          ))}
      </select>
    );
  }
  function roadmap(r: Result) {
    record("plans", { goal: r.name });
    navigate("Roadmap");
  }
  function advisor(r: Result) {
    choose(r.name);
    open("advisor");
  }
  function compareCard(r: Result, i: number) {
    return (
      <section className="surface" key={i}>
        {selectRole(r, i)}
        <div className="line space">
          <h2>{r.score}% fit</h2>
          <span>
            #{r.position} <Delta r={r} />
          </span>
        </div>
        <Chart r={r} />
        <h3>Skills to develop</h3>
        <p>
          {r.gaps.join(" · ") ||
            "All four skills selected. Validate them with a work sample."}
        </p>
        <button className="primary" onClick={() => roadmap(r)}>
          Build roadmap <ArrowRight />
        </button>
        <Proof
          r={r}
          major={p.major || p.field}
          partner={p.minor}
          school={p.school}
        />
        <Exposure r={r} />
      </section>
    );
  }
  const done = db.progress[plan.name] || [];
  return (
    <div className="v2">
      <header>
        <nav>
          <button className="wordmark" onClick={() => navigate("Rankings")}>
            <ChartNoAxesColumnIncreasing strokeWidth={3} />
            Career Signal
          </button>
          <div className="navlinks">
            {sections.map((t) => (
              <button
                key={t}
                aria-current={tab === t ? "page" : undefined}
                onClick={() => navigate(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <button className="schoolbutton" onClick={() => navigate("school")}>
            <GraduationCap /> My school
          </button>
          <button
            className="primary"
            onClick={() => advisor(tab === "Roadmap" ? plan : a)}
          >
            <MessageCircle />
            Advisor
          </button>
        </nav>
      </header>
      {tab === "Rankings" && (
        <Sky
          roles={list}
          select={(i) => details(list[i])}
          saved={saved}
          edit={() => open("edit")}
        />
      )}
      <main key={tab} id="workspace">
        {writeError && (
          <p role="alert">
            Browser storage unavailable. Changes may not persist.
          </p>
        )}
        <div className="heading2">
          <div>
            <h1>
              {tab === "Rankings"
                ? "Career rankings"
                : tab === "Compare"
                  ? "Compare careers"
                  : tab === "Roadmap"
                    ? "Recruiting roadmap"
                    : "Methodology"}
            </h1>
            <p>
              {tab === "Rankings"
                ? "Explore 44 paths and see how your priorities change the order."
                : tab === "Compare"
                  ? "Compare two roles using the same profile and weights."
                  : tab === "Roadmap"
                    ? "Turn your target role into a four-week work sample."
                    : "How Career Signal turns a profile into a ranked list."}
            </p>
          </div>
          <button onClick={() => open("edit")}>
            <Pencil />
            {saved ? "Edit profile" : "Edit sample profile"}
          </button>
        </div>
        {tab === "Rankings" && (
          <div className="board">
            <aside className="surface">
              <div className="line">
                <h2>{saved ? "My profile" : "Sample profile"}</h2>
                <button
                  className="plain"
                  aria-label="Edit profile"
                  onClick={() => open("edit")}
                >
                  <Pencil />
                </button>
              </div>
              <div className="person">
                <div className="monogram">
                  {p.field
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <b>{p.major || p.field}</b>
                  <small>{p.school || p.goal}</small>
                </div>
              </div>
              <small>Experience</small>
              <p>{p.experience.join(" · ") || "None selected"}</p>
              <small>Skills</small>
              <div className="wrap space">
                {p.skills.map((s) => (
                  <span className="token" key={s}>
                    {s}
                  </span>
                ))}
                {!p.skills.length && "None selected"}
              </div>
              <hr />
              <div className="line">
                <h2>
                  <SlidersHorizontal size={17} /> Priorities
                </h2>
                <button
                  className="plain"
                  onClick={() => record("resets", { weights: standard })}
                >
                  <RotateCcw />
                  Reset
                </button>
              </div>
              <p>Move a slider to re-rank all paths.</p>
              {factors.map((f, i) => (
                <label className="weight" key={f}>
                  <span className="line">
                    {f}
                    <b>{Math.round((w[i] * 100) / total)}%</b>
                  </span>
                  <input
                    aria-label={f + " weight"}
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={w[i]}
                    onChange={(e) => {
                      const arr = w.map((v, j) =>
                        j === i ? +e.target.value : v,
                      );
                      if (valid(arr)) record("weightChanges", { weights: arr });
                    }}
                  />
                </label>
              ))}
              <small>
                Shares normalize automatically. Keep at least one priority above
                zero.
              </small>
              <button
                className="plain how"
                onClick={() => navigate("Methodology")}
              >
                How scoring works <ArrowUpRight />
              </button>
            </aside>
            <section className="results">
              <div className="highlight">
                <div>
                  <small>HIGHEST MATCH</small>
                  <h2>{top.name}</h2>
                  <p>
                    {top.matched.length} of 4 skills · {top.work.length}{" "}
                    relevant experience{" "}
                    {top.work.length === 1 ? "area" : "areas"}
                  </p>
                  <button className="plain" onClick={() => details(top)}>
                    Why this path? <ArrowRight />
                  </button>
                </div>
                <div
                  className="dial"
                  style={{
                    background:
                      "conic-gradient(#4ee0b6 " + top.score + "%,#ffffff26 0)",
                  }}
                >
                  <div>
                    <b>{top.score}%</b>
                    <span>FIT</span>
                  </div>
                </div>
              </div>
              <div className="filterbar">
                <div>
                  <Search size={18} />
                  <input
                    aria-label="Search careers"
                    placeholder="Search careers or skills"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Field"
                  value={group}
                  onChange={(e) => filter(e.target.value)}
                >
                  <option value="">All fields</option>
                  {[...new Set(list.map((x) => x.group))].sort().map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
                <button aria-pressed={only} onClick={() => toggle(!only)}>
                  <Bookmark />
                  Saved {db.book.length}
                </button>
              </div>
              <div className="surface rows">
                <div className="rowtitle rowgrid">
                  <span>#</span>
                  <span>Career · {matches.length}</span>
                  <span>Profile fit</span>
                  <span title="Rank change from default weights">Shift</span>
                  <span />
                </div>
                {matches.slice(0, count).map((r) => (
                  <div className="careerrow" key={r.name}>
                    <button className="rowgrid" onClick={() => details(r)}>
                      <small>{r.position}</small>
                      <span>
                        <b>{r.name}</b>
                        <small>
                          {r.group} ·{" "}
                          {r.gaps.length
                            ? r.gaps.length +
                              " skill gap" +
                              (r.gaps.length === 1 ? "" : "s")
                            : "All skills matched"}
                        </small>
                      </span>
                      <span className="fitbar">
                        <span className="track">
                          <span style={{ width: r.score + "%" }} />
                        </span>
                        {r.score}%
                      </span>
                      <Delta r={r} />
                    </button>
                    <button
                      className="plain"
                      aria-label={"Save " + r.name}
                      aria-pressed={db.book.includes(r.name)}
                      onClick={() => bookmark(r)}
                    >
                      <Bookmark
                        fill={
                          db.book.includes(r.name) ? "currentColor" : "none"
                        }
                      />
                    </button>
                  </div>
                ))}
                {!matches.length && (
                  <div className="nothing">
                    No matching paths.{" "}
                    <button
                      onClick={() => {
                        toggle(false);
                        search("");
                        filter("");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
                {matches.length > count && (
                  <button
                    className="plain more"
                    onClick={() => more(count + 10)}
                  >
                    Show more paths <ChevronRight />
                  </button>
                )}
              </div>
              <small className="caption">
                Shift shows rank movement from the default weights. Fit measures
                profile overlap, not hiring odds.
              </small>
            </section>
          </div>
        )}
        {tab === "Compare" && (
          <>
            <div className="callout">
              {a.score === b.score
                ? "Same rounded fit. Compare the work samples and gaps."
                : (a.score > b.score ? a.name : b.name) +
                  " leads by " +
                  Math.abs(a.score - b.score) +
                  " points."}{" "}
              Shared skills:{" "}
              {a.skills.filter((s) => b.skills.includes(s)).join(", ") ||
                "none"}
              .
            </div>
            <div className="pair">
              {compareCard(a, 0)}
              {compareCard(b, 1)}
            </div>
          </>
        )}
        {tab === "Roadmap" && (
          <div className="pair">
            <section className="surface">
              {selectRole(plan, 2)}
              <h2 className="space">{readiness(plan, done)}% readiness</h2>
              <progress max={100} value={readiness(plan, done)} />
              <p>
                {plan.matched.length}/4 reported skills · {done.length}/4
                practice milestones. Self-assessment only.
              </p>
              <h3>Focus first</h3>
              <p>
                {plan.gaps.join(" · ") ||
                  "Demonstrate your skills with reviewed work."}
              </p>
              {approach(plan).map(([title, text], i) => (
                <label key={title} className="milestone">
                  <input
                    type="checkbox"
                    checked={done.includes(i)}
                    onChange={() =>
                      record(done.includes(i) ? "unchecked" : "milestones", {
                        progress: {
                          ...db.progress,
                          [plan.name]: done.includes(i)
                            ? done.filter((n) => n !== i)
                            : [...done, i],
                        },
                      })
                    }
                  />
                  <span>
                    Week {i + 1} · {title}
                    <small>{text}</small>
                  </span>
                </label>
              ))}
              <button onClick={() => advisor(plan)}>
                Ask advisor <ArrowRight />
              </button>
            </section>
            <section className="surface">
              <h2>{plan.name}</h2>
              <Proof
                r={plan}
                major={p.major || p.field}
                partner={p.minor}
                school={p.school}
              />
              <button className="primary" onClick={() => navigate("school")}>
                Explore campus options <ArrowRight />
              </button>
              <Exposure r={plan} />
            </section>
          </div>
        )}
        {tab === "Methodology" && (
          <div className="pair">
            <section className="surface">
              <h2>How rankings work</h2>
              <p>
                Each of 44 profiles has four skills, two experience areas,
                related academic fields and two goals. The default score awards
                10 points per matching skill, 20 for one matching experience
                area or 25 for both, 15 for a field match and 20 for a goal
                match.
              </p>
              <h3>Weighted fit</h3>
              <p>
                Divide each component by its maximum, multiply by its share of
                your slider total, then add and multiply by 100. Sort by the
                unrounded result, breaking ties alphabetically. Displayed values
                are rounded.
              </p>
              <h3>Current example · {top.name}</h3>
              <Chart r={top} />
              <p>
                {top.contributions.map((x) => x.toFixed(2)).join(" + ")} ≈{" "}
                {top.score} points. Default rank #{top.defaultRank}.
              </p>
              <h3>Readiness</h3>
              <p>
                Each of four self-reported skills and four completed practice
                milestones counts for one eighth. Changing your weights does not
                change completed work. Readiness does not certify performance.
              </p>
            </section>
            <section className="surface">
              <h2>Limits and sources</h2>
              <p>
                Profiles, weights and task pairings are editorial. Fit has not
                been validated against offers. Pay, school prestige, GPA and AI
                exposure do not enter the score. Campus rankings use federal
                data and may group multiple majors together.
              </p>
              <p>
                <a
                  href="https://www.onetcenter.org/database.html"
                  target="_blank"
                >
                  O*NET 30.1 ↗
                </a>{" "}
                provides example tasks from related occupations, under{" "}
                <a href="https://creativecommons.org/licenses/by/4.0/">
                  CC BY 4.0
                </a>
                . A related occupation may cover only part of a role.
              </p>
              <a
                href="https://github.com/paytonnguyen-creator/paytonnguyen-creator.github.io/tree/campus-planners/campus-planners/CareerSignal"
                target="_blank"
              >
                Source and technical walkthrough ↗
              </a>
              <hr />
              <h2>This browser’s activity</h2>
              <p>
                Onboarding is a saved profile. Activation is a subsequent save
                of a role, comparison or completed milestone. Counts are local
                to this device and include demo interactions.
              </p>
              {Object.entries({
                Visits: db.events.visits || 0,
                "Profile saves": db.events.profileSaves || 0,
                Activated: db.events.activation ? "Yes" : "No",
                Comparisons: db.events.comparisons || 0,
                "Role opens": db.events.details || 0,
                "Milestones checked": db.events.milestones || 0,
                "Active days": db.days.length,
              }).map(([label, v]) => (
                <div className="line metric" key={label}>
                  {label}
                  <b>{v}</b>
                </div>
              ))}
            </section>
          </div>
        )}
      </main>
      {panel === "edit" && <Editor p={p} save={updateProfile} close={close} />}
      {panel === "advisor" && (
        <Modal title="Career advisor" close={close}>
          <Advisor p={p} r={a} track={() => record("questions")} />
        </Modal>
      )}
      {panel === "detail" && (
        <Modal title={a.name} close={close}>
          <div className="line">
            <h2>{a.score}% fit</h2>
            <span>
              Default {a.baseline}% · #{a.defaultRank}
            </span>
          </div>
          <Chart r={a} />
          <div className="wrap space">
            <button className="primary" onClick={() => roadmap(a)}>
              Build roadmap
            </button>
            <button onClick={() => navigate("Compare")}>Compare</button>
            <button onClick={() => advisor(a)}>Ask advisor</button>
          </div>
          <h3>Skills to develop</h3>
          <p>
            {a.gaps.join(", ") ||
              "All four selected. Test them with a work sample."}
          </p>
          <Proof
            r={a}
            major={p.major || p.field}
            partner={p.minor}
            school={p.school}
          />
          <Exposure r={a} />
        </Modal>
      )}
    </div>
  );
}
