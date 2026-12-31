"use client";
import { useEffect, useState } from "react";
import { Advisor, Editor, Exposure, Modal, useProfile } from "./shared";
import { rank, Match } from "../engine";
import { story, routes, berk, lenses } from "../lens";
import { impact } from "../insight";
import {
  ArrowUpRight,
  ArrowRight,
  Compass,
  Split,
  Sparkles,
  ChartColumn,
  PenLine,
  Sun,
  Check,
  Copy,
} from "lucide-react";
const events = [
  "visit",
  "profile_saved",
  "compared",
  "pitch_copied",
  "asked",
  "route_selected",
];
function track(name: string) {
  const today = new Date().toISOString().slice(0, 10);
  const log = JSON.parse(localStorage.getItem("studio-events") || "{}");
  log[today] ??= {};
  log[today][name] = (log[today][name] || 0) + 1;
  localStorage.setItem("studio-events", JSON.stringify(log));
}
function Metrics() {
  const days = Object.values(
    JSON.parse(localStorage.getItem("studio-events") || "{}"),
  ) as Record<string, number>[];
  return (
    <>
      <p>Activity on this browser only · {days.length} active days</p>
      {events.map((e) => (
        <div className="line metric" key={e}>
          {e.replace("_", " ")}
          <b>{days.reduce((v, d) => v + (d[e] || 0), 0)}</b>
        </div>
      ))}
      <p>
        Activation means saving a profile and then comparing roles, copying a
        pitch or asking for guidance.
      </p>
      <b>
        {days.some((d) => d.activated) ? "Activated" : "Awaiting activation"}
      </b>
    </>
  );
}
function Scenery() {
  return (
    <svg
      className="scene"
      viewBox="0 0 500 300"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <circle cx="308" cy="131" r="105" fill="#ffab4a" />
      <circle cx="308" cy="131" r="83" fill="#ffca66" />
      <path fill="#ef8052" d="M0 265Q107 99 230 157T500 80V300H0" />
      <path fill="#9ab5a0" d="M0 164Q80 96 218 192T500 115V300H0" />
      <path fill="#30796c" d="M0 202Q83 130 220 218T500 142V300H0" />
      <path fill="#114e47" d="M0 265Q123 163 250 239Q380 292 500 187V300H0" />
      <path
        fill="#fff1c8"
        d="M100 300Q125 273 256 253C441 219 184 228 306 174C218 229 484 225 292 266Q200 282 196 300"
      />
      <g fill="none" stroke="#173f39" strokeWidth="3" strokeLinecap="round">
        <path d="M82 93q12 -3 20 7q5 -14 18 -15M135 57q9 0 14 7q5 -10 13 -11M390 61q10 -2 18 6q4 -10 15 -12" />
      </g>
    </svg>
  );
}
import Campus from "./Campus";
export default function Home() {
  const [campus, visit] = useState(false);
  const { p, save, saved } = useProfile("studio-profile");
  const [tab, go] = useState("Studio"),
    [dialog, open] = useState(""),
    [focus, choose] = useState(""),
    [other, second] = useState(""),
    [route, swap] = useState(0),
    [query, search] = useState(""),
    [copied, copy] = useState(false);
  useEffect(() => {
    track("visit");
  }, []);
  const list = rank(p),
    a = list.find((x) => x.name === focus) || list[0],
    b =
      list.find((x) => x.name === other && x !== a) ||
      list.find((x) => x !== a)!,
    s = story(p, a),
    pair = routes[route];
  function action(e: string) {
    track(e);
    if (saved) track("activated");
  }
  function navigate(t: string) {
    go(t);
    if (t === "Compare") action("compared");
    window.scrollTo(0, 0);
  }
  function select(r: Match, first = true) {
    return (
      <select
        aria-label={first ? "Primary career" : "Second career"}
        value={r.name}
        onChange={(e) => {
          if (first) {
            if (e.target.value === b.name) second(a.name);
            choose(e.target.value);
            copy(false);
          } else second(e.target.value);
          if (tab === "Compare") action("compared");
        }}
      >
        {list
          .filter((x) => first || x !== a)
          .map((x) => (
            <option key={x.name}>{x.name}</option>
          ))}
      </select>
    );
  }
  function comparison(r: Match, first: boolean) {
    return (
      <div className="card">
        {select(r, first)}
        <h2 className="score">{r.score}% fit</h2>
        <progress value={r.score} max={100} />
        <h3>Relevant majors</h3>
        {r.fields.join(" · ")}
        <h3>Skills to develop</h3>
        {r.gaps.join(", ") || "All listed skills covered"}
        <h3>Test the work</h3>
        {r.task}.<Exposure r={r} />
        <button
          onClick={() => {
            choose(r.name);
            navigate("Studio");
          }}
        >
          Build my pitch <ArrowRight />
        </button>
      </div>
    );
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
        {dialog === "edit" && (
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
      <nav>
        <div className="logo">
          <Sun size={30} /> Career Signal <sup>UX</sup>
        </div>
        <button className="schoolentry" onClick={() => visit(true)}>
          My school
        </button>
        {["Studio", "Compare", "Major routes", "Advisor"].map((t) => (
          <button
            className={t === tab ? "active" : ""}
            key={t}
            onClick={() => navigate(t)}
          >
            {t}
          </button>
        ))}
        <button aria-label="Activity" onClick={() => open("Activity")}>
          <ChartColumn />
        </button>
      </nav>
      <main>
        <div className="profile line">
          <div>
            <span className="dot" /> {saved ? "My profile" : "Sample profile"} ·{" "}
            <b>{p.major || p.field}</b>
          </div>
          <button onClick={() => open("edit")}>
            <PenLine />
            Edit profile
          </button>
        </div>
        {tab === "Studio" && (
          <>
            <section className="hero">
              <Scenery />
              <div>
                <small>YOUR CAREER STUDIO</small>
                <h1>
                  Turn your major
                  <br /> into a <i>story.</i>
                </h1>
                <button
                  className="primary"
                  onClick={() => navigate("Major routes")}
                >
                  Explore major routes <ArrowUpRight />
                </button>
              </div>
            </section>
            <div className="columns">
              <div className="card">
                <div className="cap">
                  <Compass /> DIRECTION
                </div>
                <h2>Choose a path</h2>
                <input
                  aria-label="Search careers"
                  placeholder="Search careers, skills or majors"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                <div className="scroll">
                  {list
                    .filter((r) =>
                      [
                        r.name,
                        ...r.fields,
                        ...r.skills,
                        r.group,
                        ...Object.keys(lenses).filter((k) =>
                          r.fields.includes(lenses[k][0]),
                        ),
                      ]
                        .join(" ")
                        .toLowerCase()
                        .includes(query.toLowerCase().trim()),
                    )
                    .map((r) => (
                      <button
                        key={r.name}
                        className="choice"
                        aria-pressed={a === r}
                        onClick={() => {
                          choose(r.name);
                          copy(false);
                        }}
                      >
                        {r.name}
                        <b>{r.score}%</b>
                      </button>
                    ))}
                </div>
                <button className="plain" onClick={() => navigate("Compare")}>
                  <Split /> Compare careers
                </button>
                <p>
                  <small>
                    Fit estimates reflect skills (40%), experience (25%), field
                    (15%) and goals (20%).
                  </small>
                </p>
              </div>
              <div className="card">
                <div className="cap">
                  <Sparkles /> YOUR POSITIONING
                </div>
                <h2>{a.name}</h2>
                <blockquote>{s.statement}</blockquote>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(s.statement);
                      copy(true);
                      action("pitch_copied");
                      setTimeout(() => copy(false), 2000);
                    } catch {
                      window.prompt("Copy pitch", s.statement);
                    }
                  }}
                >
                  {copied ? <Check /> : <Copy />}
                  {copied ? "Copied" : "Copy pitch"}
                </button>
                <h3>Back it up</h3>
                <p>{s.proof}. Only claim work you have completed.</p>
                <Exposure r={a} />
                <button className="primary" onClick={() => navigate("Advisor")}>
                  Ask your advisor <ArrowRight />
                </button>
              </div>
            </div>
          </>
        )}
        {tab === "Compare" && (
          <>
            <h1>Compare careers</h1>
            <p>Test two paths against the same profile.</p>
            <div className="duo">
              {comparison(a, true)}
              {comparison(b, false)}
            </div>
          </>
        )}
        {tab === "Major routes" && (
          <>
            <h1>
              Different majors, <i>same goal.</i>
            </h1>
            <p>Compare the evidence each route can bring to an interview.</p>
            <div className="wrap">
              {routes.map((x, i) => (
                <button
                  key={x.role}
                  aria-pressed={i === route}
                  onClick={() => swap(i)}
                >
                  {x.role}
                </button>
              ))}
            </div>
            <div className="duo">
              {[pair.a, pair.b].map((name, i) => (
                <div key={name} className="card">
                  <div className="cap">ROUTE 0{i + 1}</div>
                  <h2>{name}</h2>
                  <p>{i ? pair.right : pair.left}</p>
                  <h3>Evidence to build</h3>
                  <p>{lenses[name][2]}.</p>
                  <button
                    onClick={() => {
                      save({
                        ...p,
                        major: name,
                        field: lenses[name][0],
                        angle: "",
                      });
                      choose(pair.role);
                      track("route_selected");
                      navigate("Studio");
                    }}
                  >
                    Use this major <ArrowRight />
                  </button>
                </div>
              ))}
            </div>
            <div className="tint">
              {pair.note}{" "}
              {!route && (
                <a href={berk} target="_blank">
                  Berkeley requirements ↗
                </a>
              )}
            </div>
            <button onClick={() => open("edit")}>Explore another major</button>
          </>
        )}
        {tab === "Advisor" && (
          <div className="card chat">
            <h1>Career advisor</h1>
            {select(a)}
            <Advisor
              key={a.name + JSON.stringify(p)}
              p={p}
              r={a}
              track={() => action("asked")}
            />
          </div>
        )}
      </main>
      {dialog === "edit" && (
        <Editor
          p={p}
          save={(v) => {
            save(v);
            track("profile_saved");
            choose("");
            copy(false);
          }}
          close={close}
        />
      )}
      {dialog === "Activity" && (
        <Modal title="Product activity" close={close}>
          <Metrics />
        </Modal>
      )}
    </>
  );
}
