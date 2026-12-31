import type { Turn } from "./signal";
import schools from "./schools.json";
import { evidence } from "./catalog";
import { roles } from "./engine";
export type Finding = { label: string; url: string; text: string };
export type Report = { at: string; findings: Finding[]; missing: string[] };
const clean = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const words = (s: string) => new Set(s.toLowerCase().match(/[a-z]{3,}/g) || []);
const terms = (s: string) =>
  [...words(s)].filter(
    (k) =>
      ![
        "the",
        "and",
        "for",
        "what",
        "are",
        "you",
        "can",
        "from",
        "how",
        "find",
        "about",
        "show",
        "latest",
        "that",
        "with",
        "would",
        "which",
        "does",
        "have",
        "should",
        "into",
        "this",
        "there",
        "want",
        "compare",
        "research",
        "please",
      ].includes(k),
  );
const score = (s: string, keys: string[]) =>
  keys.filter((x) => words(s).has(x)).length;
const money = (n: number) => "$" + n.toLocaleString("en-US");
const bls: Record<string, string> = {
  "13-1111": "business-and-financial/management-analysts",
  "15-2051": "math/data-scientists",
  "15-1212":
    "computer-and-information-technology/information-security-analysts",
  "15-1211": "computer-and-information-technology/computer-systems-analysts",
  "13-1161": "business-and-financial/market-research-analysts",
  "13-1082": "business-and-financial/project-management-specialists",
  "13-1081": "business-and-financial/logisticians",
  "13-1071": "business-and-financial/human-resources-specialists",
  "13-1151": "business-and-financial/training-and-development-specialists",
  "41-9031": "sales/sales-engineers",
  "11-2022": "management/sales-managers",
  "27-3031": "media-and-communication/public-relations-specialists",
  "15-1244":
    "computer-and-information-technology/network-and-computer-systems-administrators",
};
export function digest(body: string, url: string, q: string) {
  if (
    !body.includes("Markdown Content:") ||
    body
      .match(/^URL Source: (.+)$/m)?.[1]
      .trim()
      .replace(/\/$/, "") !== url.replace(/\/$/, "") ||
    /captcha|access denied|target url returned error|verify you are human/i.test(
      body.slice(0, 800),
    )
  )
    return "";
  if (url.includes("www.bls.gov/")) {
    const lines = body.split("\n").map(clean);
    return [
      lines.find((x) => /^The median annual wage .*\$[\d,]+.*20\d\d/.test(x)),
      lines.find((x) => /^Employment of .+projected to .+20\d\d/.test(x)),
    ]
      .filter(Boolean)
      .map((s) => s!.split(". ")[0].replace(/\.$/, "") + ".")
      .join(" ");
  }
  if (url.includes("onetonline.org/")) {
    const task = body.match(/## Tasks\s+\* +([^\n]+)/)?.[1];
    const wage = body.match(
      /Median wages\s*\((20\d\d)\)[^\n]{0,55}?(\$[\d,]+) annual/,
    );
    return [
      wage ? "US median annual wage (" + wage[1] + ") · " + wage[2] + "." : "",
      task ? "Example task · " + clean(task) : "",
    ]
      .filter(Boolean)
      .join(" ");
  }
  if (url.includes("discovery.berkeley.edu/")) {
    const part = body.split(/### Employment\b/i)[1]?.split(/\n#/)[0] || "";
    if (!/alumni find employment/i.test(part)) return "";
    const examples = [...part.matchAll(/^\* +([^\n]+)/gm)]
      .map((x) => clean(x[1]))
      .filter((x) => x.length < 85);
    return examples.length
      ? "Alumni job examples include " +
          examples.slice(0, 6).join(", ") +
          ". No placement rate is implied."
      : "";
  }
  if (
    /cluster/i.test(q) &&
    url.includes("undergraduate.catalog.berkeley.edu")
  ) {
    const segment = body.match(
      /approved clusters[^\n]*:\s*([\s\S]*?)(?:\n[^\s*]|$)/i,
    )?.[1];
    const names = segment
      ? [...segment.matchAll(/^\* +([^\n]+)/gm)]
          .map((x) => clean(x[1]))
          .filter((x) => x.length < 80)
      : [];
    if (names.length)
      return (
        "Approved clusters listed in the catalog · " + names.join(", ") + "."
      );
  }
  const keys = terms(q).map((k) => k.replace(/s$/, ""));
  const lines = body
    .split("Markdown Content:")[1]
    .split("\n")
    .map(clean)
    .filter(
      (x) =>
        x.length > 40 &&
        x.length < 1100 &&
        !/^(skip|home|copyright|image|menu|search)|https?:|@/i.test(x),
    );
  const best = lines
    .map((s) => ({
      s,
      n:
        score(s.toLowerCase().replace(/s\b/g, ""), keys) +
        (/cluster/i.test(q) && /cluster/i.test(s) ? 10 : 0) +
        (/gpa|grade/i.test(q) && /\bGPA\b|grade of/i.test(s) ? 5 : 0),
    }))
    .sort((a, b) => b.n - a.n)[0];
  if (!best?.n) return "";
  return best.s.length > 320 ? best.s.slice(0, 317) + "…" : best.s;
}
async function request(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
  });
  if (!response.ok) throw Error("Source unavailable");
  return response;
}
async function page(
  label: string,
  url: string,
  q: string,
  signal: AbortSignal,
) {
  const raw = await (await request("https://r.jina.ai/" + url, signal)).text();
  const text = digest(raw, url, q);
  return text ? [{ label, url, text }] : [];
}
async function scorecard(id: string, signal: AbortSignal) {
  const fields = [
    "id",
    "school.name",
    "latest.cost.tuition.in_state",
    "latest.cost.tuition.out_of_state",
    "latest.completion.rate_suppressed.overall",
    "latest.earnings.10_yrs_after_entry.median",
  ];
  const data = await (
    await request(
      "https://api.data.gov/ed/collegescorecard/v1/schools.json?api_key=DEMO_KEY&id=" +
        id +
        "&fields=" +
        fields.join(","),
      signal,
    )
  ).json();
  const row = data.results?.[0];
  if (!row || String(row.id) !== id) return [];
  const facts = fields
    .slice(2)
    .map((k, i) =>
      !Number.isFinite(row[k])
        ? ""
        : [
            "In-state tuition",
            "Out-of-state tuition",
            "Completion",
            "Median earnings 10 years after entry",
          ][i] +
          " " +
          (i === 2 ? (100 * row[k]).toFixed(1) + "%" : money(row[k])),
    )
    .filter(Boolean);
  return facts.length
    ? [
        {
          label: row["school.name"] + " · College Scorecard",
          url: "https://collegescorecard.ed.gov/school/?" + id,
          text:
            facts.join(" · ") +
            ". Institution-wide figures. Reporting years vary.",
        },
      ]
    : [];
}
async function jobs(
  board: string,
  role: string,
  q: string,
  signal: AbortSignal,
) {
  const data = await (
    await request(
      "https://boards-api.greenhouse.io/v1/boards/" + board + "/jobs",
      signal,
    )
  ).json();
  const intern = /intern/i.test(q);
  const title = role
    .toLowerCase()
    .replace("software engineering", "software engineer")
    .replace("product management", "product manager")
    .replace("data science", "data scientist")
    .replace("cybersecurity analyst", "security")
    .replace("product design", "product designer")
    .replace("strategy consulting", "strategy");
  const matches = data.jobs.filter(
    (j: any) =>
      typeof j.title === "string" &&
      j.title.toLowerCase().includes(title) &&
      (!intern || /intern\b|internship/i.test(j.title)) &&
      /^https:\/\//.test(j.absolute_url),
  );
  return matches
    .slice(0, 2)
    .map((j: any) => ({
      label: board + " · " + j.title,
      url: j.absolute_url,
      text:
        [
          j.location?.name,
          j.updated_at ? "Posting updated " + j.updated_at.slice(0, 10) : "",
        ]
          .filter(Boolean)
          .join(" · ") || "Check eligibility on the employer site.",
    }));
}
async function papers(topic: string, signal: AbortSignal) {
  const url =
    "https://api.crossref.org/works?rows=6&query.title=" +
    encodeURIComponent(topic);
  const data = await (await request(url, signal)).json();
  return data.message.items
    .filter(
      (x: any) =>
        x.title?.[0] &&
        /^10\.\d+\//.test(x.DOI) &&
        score(x.title[0], terms(topic)) >= Math.min(2, terms(topic).length),
    )
    .slice(0, 3)
    .map((x: any) => ({
      label:
        "Crossref · " +
        (x.published?.["date-parts"]?.[0]?.[0] || "Publication"),
      url: "https://doi.org/" + x.DOI,
      text:
        clean(x.title[0]) +
        " — " +
        (x["container-title"]?.[0] || x.publisher || "Publication record"),
    }));
}

async function background(topic: string, signal: AbortSignal) {
  const url =
    "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=3&srsearch=" +
    encodeURIComponent(topic);
  const data = await (await request(url, signal)).json();
  return data.query.search
    .filter(
      (r: any) =>
        Number.isInteger(r.pageid) &&
        r.snippet &&
        score(r.title + " " + r.snippet, terms(topic)) >=
          Math.min(2, terms(topic).length),
    )
    .map((r: any) => ({
      label: "Wikipedia · " + r.title,
      url: "https://en.wikipedia.org/?curid=" + r.pageid,
      text:
        clean(
          r.snippet
            .replace(/<[^>]+>/g, "")
            .replaceAll("&amp;", "&")
            .replaceAll("&quot;", '"'),
        ) + "…",
    }));
}
export function summary(items: Finding[]) {
  const grouped = new Map<string, Set<string>>();
  for (const f of items) {
    if (!f.label.includes("→")) continue;
    const key = f.label.split(" →")[0];
    const amount = f.text.match(/\$[\d,]+/)?.[0];
    if (!amount) continue;
    if (!grouped.has(key)) grouped.set(key, new Set());
    grouped.get(key)!.add(amount);
  }
  return [...grouped]
    .map(([name, values]) => {
      const sources = items.filter(
        (x) => x.label.startsWith(name + " →") && /\$[\d,]+/.test(x.text),
      );
      if (values.size > 1)
        return (
          name +
          " · Wage figures differ. Check the occupation and reporting year before comparing them."
        );
      if (sources.length > 1)
        return (
          name +
          " · Both listings report " +
          [...values][0] +
          " as the annual median for the related occupation. O*NET and BLS can share the same underlying survey."
        );
      return "";
    })
    .filter(Boolean)
    .join(" ");
}
export async function searchLive(t: Turn, stop: AbortSignal): Promise<Report> {
  const q = t.question
      .toLowerCase()
      .replace(/\S+@\S+|https?:\/\/\S+|\b\d[\d -]{6,}\b/g, " "),
    { school, role, subjects } = t.context;
  const requests = new Map<string, (s: AbortSignal) => Promise<Finding[]>>();
  const add = (name: string, run: (s: AbortSignal) => Promise<Finding[]>) =>
    requests.set(name, run);
  const schoolData = schools.find((x) => x.name === school);
  const academic =
    /major|minor|degree|gpa|grade|admission|prereq|cluster|courses?|requirements?|declare|alumni|program/.test(
      q,
    );
  const hiring =
    /internship|hiring|job openings|job postings|vacancies|open roles|jobs at|open jobs/.test(
      q,
    );
  const wages =
    /salary|salaries|pay|wage|outlook|demand|growth|earnings|labor market|job prospects/.test(
      q,
    );
  const studies =
    /studies|papers|literature|scholar|automation|\bai\b|research on/.test(q);
  if (academic) {
    const pages = t.links.filter(
      (l) =>
        l.url.startsWith("https://") &&
        !/onetonline|ilo.org|bls.gov/.test(l.url) &&
        l.url !== schoolData?.link,
    );
    if (!pages.length && schoolData)
      pages.push({ label: school + " catalog", url: schoolData.link });
    pages.sort(
      (a, b) =>
        Number(/gpa|grade|requirements/.test(q) && !a.label.includes("·")) *
          -1 +
        Number(/gpa|grade|requirements/.test(q) && !b.label.includes("·")),
    );
    for (const l of pages.slice(0, 5))
      add(l.label, (s) =>
        page(l.label, l.url, q + " " + subjects.join(" "), s),
      );
  }
  if (
    schoolData &&
    school !== "UCSF" &&
    /tuition|school cost|completion|graduation rate|university earnings|college cost|scorecard/.test(
      q,
    )
  )
    add("College Scorecard", (s) => scorecard(schoolData.id, s));
  if (hiring) {
    const boards = ["stripe", "airbnb", "figma"];
    const named = boards.filter((b) => q.includes(b));
    for (const b of named.length ? named : boards)
      add(b + " listings", (s) => jobs(b, role, q, s));
  }
  if (studies) {
    const topic = /\bai\b|automation/.test(q)
      ? "artificial intelligence automation employment " + role
      : terms(q)
          .filter(
            (x) => !["papers", "studies", "scholarly", "recent"].includes(x),
          )
          .slice(0, 9)
          .join(" ") || role;
    add("Crossref", (s) => papers(topic, s));
  }
  if (
    wages ||
    (!requests.size &&
      /work|skill|career|task|job|role|occupat|consult|engineer|management|scientist|analyst|project/.test(
        q,
      ))
  ) {
    const names = [
      ...new Set([
        role,
        ...roles
          .filter(
            (r) =>
              q.includes(r.name.toLowerCase()) ||
              q.includes(
                r.name
                  .toLowerCase()
                  .replace("engineering", "engineer")
                  .replace("management", "manager")
                  .replace("data science", "data scientist"),
              ),
          )
          .map((r) => r.name),
      ]),
    ].slice(0, 3);
    for (const name of names) {
      const ref = evidence[name],
        path = bls[ref.code.slice(0, 7)];
      const label = name + " → " + ref.title;
      add(label + " · O*NET", (s) =>
        page(
          label + " · O*NET",
          "https://www.onetonline.org/link/summary/" + ref.code,
          q,
          s,
        ),
      );
      if (path && ref.code.endsWith(".00"))
        add(label + " · BLS", (s) =>
          page(
            label + " · BLS",
            "https://www.bls.gov/ooh/" + path + ".htm",
            q,
            s,
          ),
        );
    }
  }
  if (!requests.size) {
    const topic = terms(q).slice(0, 9).join(" ") || role;
    add("Wikipedia background", (s) => background(topic, s));
    add("Crossref", (s) => papers(topic, s));
  }
  const out = await Promise.all(
    [...requests].map(async ([name, run]) => {
      const signal = AbortSignal.any([stop, AbortSignal.timeout(20000)]);
      try {
        return { name, rows: await run(signal) };
      } catch {
        return { name, rows: [] };
      }
    }),
  );
  if (stop.aborted) throw Error("Stopped");
  const findings = out.flatMap((x) => x.rows);
  return {
    at: new Date().toISOString(),
    findings,
    missing: out.filter((x) => !x.rows.length).map((x) => x.name),
  };
}
