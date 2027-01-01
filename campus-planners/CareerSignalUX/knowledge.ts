import schools from "./schools.json";
import jobs from "./occupations.json";
import stats from "./collegeStats.json";
import concentrations from "./strengths.json";
import requirements from "./requirements.json";
import records from "./berkeley.json";
import policies from "./policy.json";
import { campuses } from "./strategy";
import { evidence } from "./catalog";
import { roles } from "./engine";
import type { Turn } from "./signal";
import berk from "./public/grades/berk.json";
import uci from "./public/grades/uci.json";
import sb from "./public/grades/sb.json";
import sd from "./public/grades/sd.json";
import ucla from "./public/grades/ucla.json";
type Course = {
  code: string;
  n: number;
  gpa: number;
  a?: number;
  hours?: number;
};
const archives: Record<string, [Course[], string, string]> = {
  "UC Berkeley": [
    berk,
    "Spring 2015",
    "https://github.com/rskwan/ucb-grade-dists",
  ],
  UCLA: [
    ucla,
    "Fall 2024–Spring 2025",
    "https://github.com/nathanhleung/uclagrades.com",
  ],
  "UC Irvine": [
    uci,
    "Fall 2024–Spring 2025",
    "https://anteaterapi.com/openapi.json",
  ],
  "UC Santa Barbara": [
    sb,
    "Fall 2021–Spring 2022",
    "https://github.com/rtora/UCSB_Grades",
  ],
  "UC San Diego": [
    sd,
    "2017 CAPE sections",
    "https://github.com/neal3560/UCSD-CAPEs-Data-Mining",
  ],
};
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const has = (q: string, name: string) =>
  (" " + q + " ").includes(" " + norm(name) + " ");
const schoolAliases: Record<string, string> = {
  berkeley: "UC Berkeley",
  ucb: "UC Berkeley",
  ucsd: "UC San Diego",
  uci: "UC Irvine",
  ucsb: "UC Santa Barbara",
  ucr: "UC Riverside",
  ucsc: "UC Santa Cruz",
  ucm: "UC Merced",
  ucd: "UC Davis",
  cmu: "Carnegie Mellon",
  upenn: "Penn",
  umich: "Michigan",
  ucla: "UCLA",
  caltech: "Caltech",
};
export function namedSchools(q: string) {
  return schools.filter((s) =>
    [
      s.name,
      s.full,
      ...Object.keys(schoolAliases).filter((k) => schoolAliases[k] === s.name),
    ].some((n) => has(q, n)),
  );
}
function dollars(n: number | null) {
  return n == null ? "unavailable" : "$" + n.toLocaleString("en-US");
}
function pct(n: number | null) {
  return n == null ? "unavailable" : (100 * n).toFixed(1) + "%";
}
function matchCode(q: string, code: string) {
  const compact = (s: string) =>
    norm(s)
      .replace(/\b(computer science|compsci|comp sci)\b/g, "cs")
      .replace(/\bmathematics\b/g, "math")
      .replace(/\bstatistics\b/g, "stat")
      .replace(/\s+/g, "");
  const target = compact(code);
  return (
    q.match(
      /(?:computer science|comp sci|[a-z]{2,})\s*[a-z]?\d{1,3}[a-z]?\b/g,
    ) || []
  ).some((x) => compact(x) === target);
}
export function enrich(t: Turn, named: string[]) {
  const q = norm(t.question),
    { school, role, subjects } = t.context;
  const list = namedSchools(q);
  const selected = list.length
    ? list
    : schools.filter((s) => s.name === school);
  const facts: string[] = [];
  const links: Turn["links"] = [];
  const cite = (label: string, url: string) => {
    if (url?.startsWith("https://")) links.push({ label, url });
  };
  const schoolCompare = list.length > 1;
  const fieldPay =
    /major|degree|graduates?|alumni|after graduation/.test(q) &&
    /pay|earn|salary|salaries|income/.test(q);
  const financial =
    /tuition|financial aid|attendance|debt|student loans?|net price|afford|cost of college|cost to attend|how expensive/.test(
      q,
    );
  const admissions =
    /admission rate|acceptance|selectiv|retention|graduation rate|completion rate|student body|class size|enrollment size/.test(
      q,
    );
  const strengths =
    /strong|strength|popular|most common|known for|speciali[sz]|top majors/.test(
      q,
    );
  const dual =
    /double major|double degree|dual degree|simultaneous|overlap|double count|two majors|pairing|combine|combination/.test(
      q,
    );
  const course =
    /\b[a-z]{2,}\s*[a-z]?\d{1,3}[a-z]?\b/.test(q) &&
    /grade|gpa|difficult|hard|easy|workload|class|course|hours/.test(q);
  for (const s of selected.slice(0, 4)) {
    const meta = stats[s.id as keyof typeof stats];
    const guide = campuses[s.name];
    const label = s.name + " · ";
    if (
      s.name === "UCSF" &&
      (financial ||
        admissions ||
        strengths ||
        fieldPay ||
        schoolCompare ||
        /undergraduate|major|minor/.test(q))
    ) {
      facts.push(
        "UCSF is a graduate and professional campus. Undergraduate comparisons do not apply.",
      );
      cite(s.name, s.link);
      continue;
    }
    if (financial || admissions || schoolCompare) {
      const details: string[] = [];
      if (financial || schoolCompare) {
        details.push(
          "Tuition " +
            dollars(meta["cost.tuition.in_state"]) +
            (guide.public
              ? " in state, " +
                dollars(meta["cost.tuition.out_of_state"]) +
                " out of state"
              : "") +
            ". Average net price " +
            dollars(meta["cost.avg_net_price.overall"]) +
            ".",
        );
        if (financial)
          details.push(
            "Annual cost of attendance " +
              dollars(meta["cost.attendance.academic_year"]) +
              ". Median debt among completers in the reporting cohort " +
              dollars(meta["aid.median_debt.completers.overall"]) +
              ".",
          );
        cite(label + "aid calculator", guide.calculator);
      }
      if (admissions || schoolCompare)
        details.push(
          "Admission " +
            pct(meta["admissions.admission_rate.overall"]) +
            ", full-time retention " +
            pct(meta["student.retention_rate.four_year.full_time"]) +
            ", completion " +
            pct(meta["completion.rate_suppressed.overall"]) +
            ". Undergraduate enrollment " +
            meta["student.size"]?.toLocaleString("en-US") +
            ".",
        );
      facts.push(label + details.join(" "));
      cite(
        label + "College Scorecard",
        "https://collegescorecard.ed.gov/school/?" + s.id,
      );
    }
    if (strengths || schoolCompare) {
      const areas =
        concentrations[s.id as keyof typeof concentrations]?.areas || [];
      if (areas.length)
        facts.push(
          label +
            "Largest fields by share of 2023–24 bachelor’s awards · " +
            [...areas]
              .sort((a, b) => b.count - a.count)
              .slice(0, 3)
              .map((x) => x.field + " " + x.share.toFixed(1) + "%")
              .join(", ") +
            ". This measures degree volume, not teaching quality.",
        );
      cite(
        "NCES · IPEDS completions",
        "https://nces.ed.gov/ipeds/use-the-data",
      );
    }
    if (fieldPay) {
      const matches = s.programs.filter((x) =>
        subjects.some((n) =>
          [x.name, x.family].some(
            (title) =>
              title && norm(title).replace(/ general$/, "") === norm(n),
          ),
        ),
      );
      if (matches.length) {
        const distinct = [
          ...new Set(
            matches
              .filter((x) => x.money)
              .map((x) => x.family + " " + dollars(x.money)),
          ),
        ];
        facts.push(
          label +
            (distinct.length
              ? "Reported field medians five years after graduation · " +
                distinct.slice(0, 4).join(", ") +
                ". These are broad fields and do not isolate individual tracks or minors."
              : "No published five-year median in the saved field data."),
        );
      } else
        facts.push(
          label +
            "I could not match that exact field to a five-year earnings record. Check the federal program listing.",
        );
      cite(
        label + "fields of study",
        "https://collegescorecard.ed.gov/school/?" +
          s.id +
          "-" +
          encodeURIComponent(s.full.replaceAll(" ", "-")) +
          "&fos_tab=true",
      );
    }
    if (dual) {
      const rules = policies[s.name as keyof typeof policies] || [];
      const relevant = (l: string) =>
        subjects.some((n) => norm(l).includes(norm(n))) || has(q, l) ? 1 : 0;
      for (const r of [...rules]
        .sort((a, b) => relevant(b.label) - relevant(a.label))
        .slice(0, 3)) {
        facts.push(label + r.label + ". " + r.note);
        cite(r.label, r.url);
      }
      if (!rules.length) {
        facts.push(
          label +
            "I have no verified pairing rule for this campus. Confirm both departments’ credit overlap, application timing and residency requirements.",
        );
        cite(label + "catalog", s.link);
      }
    }
    if (course) {
      const a = archives[s.name],
        rows = a?.[0].filter((r) => matchCode(q, r.code)) || [];
      if (rows.length) {
        facts.push(
          label +
            a[1] +
            " archive\n" +
            rows
              .slice(0, 4)
              .map(
                (r) =>
                  r.code +
                  " · mean GPA " +
                  r.gpa.toFixed(2) +
                  (r.a != null ? ", A-range " + r.a + "%" : "") +
                  (r.hours != null
                    ? ", reported workload " + r.hours + " hours/week"
                    : "") +
                  " (n=" +
                  r.n +
                  ").",
              )
              .join("\n") +
            "\nHistorical only. Instructor, term and grading changes can affect current results.",
        );
        cite(label + "grade archive", a[2]);
      } else
        facts.push(
          label +
            "No exact course match in the available archive. Check the department’s current syllabus before estimating workload.",
        );
    }
    if (
      /undergraduate research|research opportun|research program|campus resource|faculty mentor|public vs private/.test(
        q,
      )
    ) {
      const [name, description, url] = guide.resource;
      facts.push(label + name + ". " + description);
      cite(name, url);
    }
  }
  if (financial || admissions || schoolCompare)
    facts.push(
      "College Scorecard reporting years vary. These are campus figures. For a personal estimate, compare the aid calculators and your actual offers.",
    );
  if (
    school === "UC Berkeley" &&
    !course &&
    /requirements?|prereq|declare|declaration|gpa|units?|clusters?|overlap|courses?/.test(
      q,
    )
  ) {
    const minor = /minor/.test(q) && !/major/.test(q);
    for (const n of subjects.slice(0, 3)) {
      const matches = records.filter((c) => norm(c.name) === norm(n));
      const row =
        matches.find((c) => (c.kind === "Minor") === minor) ||
        (!minor ? matches[0] : undefined);
      if (!row) continue;
      const req = requirements[row.id as keyof typeof requirements];
      if (!req) continue;
      const keys = q
        .split(" ")
        .filter(
          (x) =>
            x.length > 2 &&
            !["the", "what", "for", "are", "and", "minor", "major"].includes(x),
        )
        .map((x) => x.replace(/s$/, ""));
      const score = (s: string) =>
        keys.filter((x) => s.toLowerCase().includes(x)).length +
        (/gpa|grade/.test(q) && /gpa|grade/i.test(s) ? 8 : 0) +
        (/overlap|double count/.test(q) && /overlap|double count/i.test(s)
          ? 8
          : 0) +
        (/cluster/.test(q) && /cluster/i.test(s) ? 8 : 0);
      const lines = req.lines
        .filter(
          (x) =>
            score(x) >
            (/gpa|grade|overlap|double count|cluster/.test(q) ? 7 : 0),
        )
        .sort((a, b) => score(b) - score(a))
        .slice(0, 2);
      const topics =
        /cluster/.test(q) && n === "Applied Mathematics"
          ? req.topics.slice(req.topics.indexOf("Core Requirements") + 1)
          : req.topics.slice(0, 7);
      if (lines.length || topics.length)
        facts.push(
          n +
            " · " +
            row.kind +
            " (2026–27)\n" +
            (topics.length
              ? "Selected catalog headings · " + topics.join(", ") + ".\n"
              : "") +
            lines.map((s) => "“" + s + "”").join(" ") +
            " Check the full requirements for alternatives and exceptions.",
        );
      cite(
        n + " · " + row.kind + " requirements",
        "https://undergraduate.catalog.berkeley.edu/programs/" +
          row.id +
          "/requirements-ZFjjs",
      );
    }
  }
  const market =
    /compensation|salary|salaries|pay|wage|outlook|growth|openings|earnings|income|how much.*make|job market|demand/.test(
      q,
    ) &&
    !fieldPay &&
    !financial;
  const tools =
    /skills?|software tools|technologies|tech stack|coding|programming|tools|languages|learn|prepare/.test(
      q,
    );
  const career =
    /day to day|day in|what do .* do|what does .* do|responsibilities|duties|typical day|related jobs|similar jobs|alternatives|job titles|other careers|similar careers|related careers|experience needed|education needed|job description|qualifications/.test(
      q,
    );
  if (market || tools || career) {
    const seen = new Set<string>();
    for (const name of [...new Set([role, ...named])].slice(0, 3)) {
      const ref = evidence[name],
        job = jobs[ref.code as keyof typeof jobs];
      if (!job || seen.has(ref.code)) continue;
      seen.add(ref.code);
      const m = job.market;
      const output: string[] = [];
      if (market) {
        output.push(
          "US median annual wage " +
            dollars(m.wage) +
            " in 2025. Projected employment change " +
            m.growth +
            "% over 2025–35, with about " +
            m.annualOpenings.toLocaleString("en-US") +
            " openings per year including replacements. These are national occupation figures, not starting salaries or a placement forecast.",
        );
        cite(
          "BLS · projections and wages",
          "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm",
        );
      }
      if (tools) {
        if (job.skills.length)
          output.push(
            "Highly rated skills · " + job.skills.slice(0, 5).join(", ") + ".",
          );
        if (job.knowledge.length)
          output.push(
            "Knowledge areas · " + job.knowledge.slice(0, 3).join(", ") + ".",
          );
        const skills = roles.find((x) => x.name === name)?.skills || [];
        const weight = (v: string) =>
          has(q, v)
            ? 3
            : skills.some((k) => has(norm(v), k))
              ? 2
              : /\b(sql|python|tableau|excel|power bi|javascript|java|git)\b/i.test(
                    v,
                  )
                ? 1
                : 0;
        const ordered = [...job.tools].sort((a, b) => weight(b) - weight(a));
        output.push(
          "Example tools in O*NET · " +
            ordered.slice(0, 7).join(", ") +
            ". Check which tools recur in your target postings.",
        );
      }
      if (career || tools) {
        output.push("Example duties · " + job.tasks.slice(0, 2).join(" "));
        if (career) {
          output.push(
            "Typical entry education for " +
              m.name +
              " · " +
              m.education +
              ". Related work experience · " +
              m.experience +
              ".",
          );
          if (job.titles.length)
            output.push(
              "Search titles · " + job.titles.slice(0, 4).join(", ") + ".",
            );
          output.push(
            "Related occupations · " + job.related.slice(0, 3).join(", ") + ".",
          );
          cite(
            "BLS · entry education",
            "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm",
          );
        }
      }
      facts.push(
        name +
          " → related occupation · " +
          job.title +
          (m.name.toLowerCase() !== job.title.toLowerCase()
            ? " (BLS group: " + m.name + ")"
            : "") +
          "\n" +
          output.join("\n"),
      );
      cite(
        "O*NET · " + ref.title,
        "https://www.onetonline.org/link/summary/" + ref.code,
      );
    }
  }
  if (facts.length) {
    const original =
      t.notes.startsWith("I couldn’t match") ||
      course ||
      financial ||
      schoolCompare ||
      admissions ||
      strengths ||
      fieldPay ||
      school === "UCSF"
        ? ""
        : t.notes;
    t.notes = [...facts, original].filter(Boolean).join("\n\n");
    t.links = [
      ...new Map(
        [...links, ...(original ? t.links : [])].map((l) => [l.url, l]),
      ).values(),
    ];
  }
  return t;
}
