"use client";
import { useEffect, useState } from "react";
import { rank, Match } from "../engine";
import { impact } from "../insight";
import { Advisor, Editor, Exposure, Modal, useProfile } from "./shared";
import {
  ChartNoAxesColumnIncreasing,
  Bookmark,
  Search,
  Sparkles,
  Pencil,
  ArrowRight,
  ChartPie,
  Landmark,
  BriefcaseBusiness,
  Layers,
  CodeXml,
  Radio,
  Users,
  Workflow,
  Handshake,
  Compass,
} from "lucide-react";
const groups = [
  "Data",
  "Finance",
  "Strategy",
  "Product",
  "Technology",
  "Marketing",
  "People",
  "Operations",
  "Commercial",
];
const icons = [
  ChartPie,
  Landmark,
  BriefcaseBusiness,
  Layers,
  CodeXml,
  Radio,
  Users,
  Workflow,
  Handshake,
];
function Icon({ r }: { r: Match }) {
  const i = groups.indexOf(r.group),
    Symbol = icons[i];
  return (
    <span className={"icon c" + i}>
      <Symbol />
    </span>
  );
}
import Campus from "./Campus";
export default function Home() {
  const [campus, visit] = useState(false);
  const { p, save, saved } = useProfile("signal-v1");
  const [filter, change] = useState(""),
    [group, pick] = useState(""),
    [only, show] = useState(false),
    [book, mark] = useState<string[]>([]),
    [panel, open] = useState(""),
    [role, target] = useState(""),
    [limit, more] = useState(8);
  useEffect(() => {
    mark(JSON.parse(localStorage.getItem("book") || "[]"));
  }, []);
  const list = rank(p),
    r = list.find((x) => x.name === role) || list[0];
  const matches = list.filter(
    (x) =>
      (!only || book.includes(x.name)) &&
      (!group || group === x.group) &&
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
        .includes(filter.trim().toLowerCase()),
  );
  function bookmark(name: string) {
    const b = book.includes(name)
      ? book.filter((n) => n !== name)
      : [...book, name];
    mark(b);
    localStorage.setItem("book", JSON.stringify(b));
  }
  const close = () => open("");
  if (campus)
    return (
      <main>
        <Campus
          p={
            saved
              ? p
              : {
                  ...p,
                  skills: [],
                  experience: [],
                  major: undefined,
                  field: "Other",
                }
          }
          save={save}
          edit={() => open("edit")}
          exit={() => visit(false)}
        />
        {panel === "edit" && (
          <Editor
            p={
              saved
                ? p
                : {
                    ...p,
                    skills: [],
                    experience: [],
                    major: undefined,
                    field: "Other",
                  }
            }
            save={save}
            close={close}
          />
        )}
      </main>
    );
  return (
    <>
      <header>
        <nav>
          <div className="logo">
            <ChartNoAxesColumnIncreasing size={32} strokeWidth={3.5} />
            Career Signal
          </div>
          <button className="schoolentry" onClick={() => visit(true)}>
            My school
          </button>
          <button aria-pressed={only} onClick={() => show(!only)}>
            <Bookmark />
            Saved · {book.length}
          </button>
          <button
            className="primary"
            onClick={() => {
              target("");
              open("advisor");
            }}
          >
            <Sparkles />
            Advisor
          </button>
        </nav>
      </header>
      <main>
        <div className="hero">
          <div className="eyebrow">
            <Compass size={16} /> CAREER EXPLORER
          </div>
          <h1>Find your best fit.</h1>
          <p>See how your background lines up with 44 career paths.</p>
          <div className="tools">
            <div>
              <Search />
              <input
                aria-label="Search"
                placeholder="Search roles, majors or skills"
                value={filter}
                onChange={(e) => change(e.target.value)}
              />
            </div>
            <select
              aria-label="Field"
              value={group}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="">All fields</option>
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="layout">
          <aside>
            <div className="card">
              <div className="line">
                <h2>{saved ? "My profile" : "Sample profile"}</h2>
                <button aria-label="Edit profile" onClick={() => open("edit")}>
                  <Pencil />
                </button>
              </div>
              <h3>Academic background</h3>
              <b>{p.field}</b>
              <h3>Experience</h3>
              {p.experience.join(" · ") || "None selected"}
              <h3>Skills</h3>
              <div className="wrap">
                {p.skills.map((s) => (
                  <span className="tag" key={s}>
                    {s}
                  </span>
                ))}
                {!p.skills.length && "None selected"}
              </div>
              <h3>Career goal</h3>
              {p.goal}
              <button
                className="primary bottom"
                style={{ width: "100%" }}
                onClick={() => open("edit")}
              >
                {saved ? "Edit profile" : "Personalize results"} <ArrowRight />
              </button>
            </div>
            <details className="card">
              <summary>How scoring works</summary>
              <p>
                Skills 40, experience 25, academic field 15 and goal 20. Scores
                measure overlap with curated role profiles. They cannot predict
                hiring decisions.
              </p>
            </details>
          </aside>
          <section>
            <div className="line heading">
              <h2>
                {only ? "Saved paths" : "Your matches"}{" "}
                <small>{matches.length}</small>
              </h2>
              <small>Highest fit first ↓</small>
            </div>
            {matches.slice(0, limit).map((x) => (
              <article className="card" key={x.name}>
                <button
                  className="role"
                  onClick={() => {
                    target(x.name);
                    open("detail");
                  }}
                >
                  <Icon r={x} />
                  <span className="txt">
                    <b>{x.name}</b>
                    <small>
                      {x.group} <em>·</em> {impact(x).label}
                    </small>
                  </span>
                  <span
                    className="ring"
                    style={{
                      background:
                        "conic-gradient(" +
                        (x.score >= 75 ? "#099f80" : "#6475ed") +
                        " " +
                        x.score +
                        "%,#ecedf5 0)",
                    }}
                  >
                    <span>{x.score}%</span>
                  </span>
                </button>
                <button
                  className="save"
                  aria-label={"Save " + x.name}
                  aria-pressed={book.includes(x.name)}
                  onClick={() => bookmark(x.name)}
                >
                  <Bookmark
                    fill={book.includes(x.name) ? "currentColor" : "none"}
                  />
                </button>
              </article>
            ))}
            {!matches.length && (
              <div className="card">
                <p>
                  No matching paths. Use the bookmark beside a career to save
                  it.
                </p>
                <button
                  onClick={() => {
                    show(false);
                    change("");
                    pick("");
                  }}
                >
                  Show all paths
                </button>
              </div>
            )}
            {limit < matches.length && (
              <button onClick={() => more(limit + 8)}>Show more paths</button>
            )}
          </section>
        </div>
      </main>
      {panel === "edit" && <Editor p={p} save={save} close={close} />}
      {panel === "advisor" && (
        <Modal title="Career advisor" close={close}>
          <Advisor p={p} r={r} />
        </Modal>
      )}
      {panel === "detail" && (
        <Modal title={r.name} close={close}>
          <div className="line">
            <Icon r={r} />
            <h2>{r.score}% fit</h2>
          </div>
          {["Skills", "Experience", "Academic field", "Career goal"].map(
            (label, i) => (
              <div key={label}>
                <div className="line">
                  <b>{label}</b>
                  {r.parts[i]} / {[40, 25, 15, 20][i]}
                </div>
                <progress value={r.parts[i]} max={[40, 25, 15, 20][i]} />
                <small>
                  {
                    [
                      r.skills.join(", "),
                      r.experience.join(" or "),
                      r.fields.join(" · "),
                      r.goals.join(" or "),
                    ][i]
                  }
                </small>
              </div>
            ),
          )}
          <h3>What you bring</h3>
          {[...r.matched, ...r.work].join(" · ") ||
            "Start by building a work sample."}
          <h3>What to build next</h3>
          <p>
            {r.gaps.length ? "Practice " + r.gaps.join(" and ") + ". " : ""}
            {r.task}. Show your reasoning in a one-page case study.
          </p>
          <Exposure r={r} />
          <button className="primary" onClick={() => open("advisor")}>
            <Sparkles />
            Ask about this path
          </button>
        </Modal>
      )}
    </>
  );
}
