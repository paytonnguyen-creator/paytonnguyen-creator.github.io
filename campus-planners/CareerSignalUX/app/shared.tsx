"use client";
import { useEffect, useState, useRef } from "react";
import {
  Profile,
  fields,
  skills,
  experiences,
  goals,
  sample,
  Match,
} from "../engine";
import { lenses } from "../lens";
import { advise, impact, aiSource, source } from "../insight";
import { X, ArrowUpRight, Sparkles, ArrowUp } from "lucide-react";
export function useProfile(key: string) {
  const [p, set] = useState(sample),
    [saved, mark] = useState(false);
  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (raw) {
      set(JSON.parse(raw));
      mark(true);
    }
  }, [key]);
  return {
    p,
    saved,
    save: (value: Profile) => {
      set(value);
      mark(true);
      localStorage.setItem(key, JSON.stringify(value));
    },
  };
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <div className="line">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Editor({
  p,
  save,
  close,
}: {
  p: Profile;
  save: (v: Profile) => void;
  close: () => void;
}) {
  const [v, set] = useState(p);
  function chips(key: "skills" | "experience", options: string[]) {
    return (
      <div className="wrap">
        {options.map((s) => (
          <button
            key={s}
            aria-pressed={v[key].includes(s)}
            onClick={() =>
              set({
                ...v,
                [key]: v[key].includes(s)
                  ? v[key].filter((a) => a !== s)
                  : [...v[key], s],
              })
            }
          >
            {s}
          </button>
        ))}
      </div>
    );
  }
  return (
    <Modal title="Your background" close={close}>
      <p>Choose what you can demonstrate. Saved on this device.</p>
      <label>
        Major
        <input
          list="subjects"
          placeholder="Search or enter any major"
          value={v.major || ""}
          onChange={(e) =>
            set({
              ...v,
              major: e.target.value,
              angle: "",
              field: lenses[e.target.value]?.[0] || "Other",
            })
          }
        />
      </label>
      <datalist id="subjects">
        {Object.keys(lenses).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <label>
        Closest field for scoring
        <select
          value={v.field}
          onChange={(e) => set({ ...v, field: e.target.value })}
        >
          {fields.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <label>
        My business angle (optional)
        <input
          placeholder="how policy changes business costs"
          value={v.angle || ""}
          onChange={(e) => set({ ...v, angle: e.target.value })}
        />
      </label>
      <label>
        Career goal
        <select
          value={v.goal}
          onChange={(e) => set({ ...v, goal: e.target.value })}
        >
          {goals.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <h3>Experience</h3>
      {chips("experience", experiences)}
      <h3>Skills</h3>
      {chips("skills", skills)}
      <div className="line bottom">
        <button onClick={() => set({ ...v, skills: [], experience: [] })}>
          Clear selections
        </button>
        <button
          className="primary"
          onClick={() => {
            save(v);
            close();
          }}
        >
          Update matches
        </button>
      </div>
    </Modal>
  );
}
export function Exposure({ r }: { r: Match }) {
  const a = impact(r);
  return (
    <div className="tint">
      <b>AI outlook · {a.label}</b>
      <p>{a.text}</p>
      <small>Editorial task assessment. Job losses are uncertain.</small>
      <div className="wrap">
        <a href={aiSource} target="_blank">
          ILO study ↗
        </a>
        <a href={source} target="_blank">
          BLS outlook ↗
        </a>
        <a
          href={
            "https://www.onetonline.org/find/quick?s=" +
            encodeURIComponent(r.name)
          }
          target="_blank"
        >
          Search O*NET ↗
        </a>
      </div>
    </div>
  );
}
type Reply = {
  q: string;
  answer: string;
  mode: string;
  links: { title: string; url: string }[];
};
export function Advisor({
  p,
  r,
  track,
}: {
  p: Profile;
  r: Match;
  track?: () => void;
}) {
  const [q, set] = useState(""),
    [busy, wait] = useState(false),
    [online, toggle] = useState(false),
    [history, update] = useState<Reply[]>([]);
  async function ask(question: string) {
    if (busy || !question.trim()) return;
    wait(true);
    set("");
    track?.();
    let reply = {
      answer: advise(p, r.name, question),
      mode: "Offline guide",
      links: [],
    };
    if (online)
      try {
        const response = await fetch("/api/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: p,
            target: r.name,
            question,
            online,
          }),
        });
        if (!response.ok) throw Error();
        reply = await response.json();
      } catch {
        reply.mode = "Offline guide · search unavailable";
      }
    update((h) => [{ ...reply, q: question }, ...h]);
    wait(false);
  }
  return (
    <div>
      <p>
        Exploring <b>{r.name}</b> with your profile
      </p>
      <div className="wrap">
        {[
          "Which major fits?",
          "Will AI change this role?",
          "What should I build?",
          "Write my pitch",
          "Compare my options",
        ].map((s) => (
          <button key={s} disabled={busy} onClick={() => ask(s)}>
            {s}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <input
          maxLength={800}
          placeholder="Ask about a career or major…"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <button className="primary" aria-label="Ask" disabled={busy}>
          <ArrowUp />
        </button>
      </form>
      <label className="consent">
        <input
          type="checkbox"
          checked={online}
          onChange={(e) => toggle(e.target.checked)}
        />{" "}
        AI web search · sends profile and question to OpenAI if configured
      </label>
      <div aria-live="polite">
        {busy && <p>Researching…</p>}
        {history.map((a, i) => (
          <div className="reply" key={i}>
            <h3>{a.q}</h3>
            <small>
              <Sparkles size={14} /> {a.mode}
            </small>
            <p>{a.answer}</p>
            {a.links.map((l, j) => (
              <a key={j} href={l.url} target="_blank">
                {l.title}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
