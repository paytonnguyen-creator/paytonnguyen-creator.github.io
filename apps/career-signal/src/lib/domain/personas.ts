import type { Profile } from "./schema";

/* Synthetic people used by demonstration mode. They match the hypothetical
 * personas in docs/01-product-requirements.md and describe nobody real. */
export type Persona = { id: "maya" | "theo" | "ines"; tagline: string; profile: Profile };

export const PERSONAS: Persona[] = [
  {
    id: "maya", tagline: "Undecided, with more evidence than she realizes",
    profile: {
      name: "Maya", disciplines: ["psychology"], exploring: true, goals: [],
      interests: ["behavior", "health", "media"], work: ["interview", "research"],
      experiences: [
        { id: "maya-1", kind: "work", title: "Barista and shift lead", detail: "Trained new staff, noticed the morning line stalled at the pickup counter and suggested a new order layout.", skills: ["processImprovement", "leadership", "stakeholders"] },
        { id: "maya-2", kind: "research", title: "Memory lab research assistant", detail: "Ran study sessions with participants, cleaned survey responses and summarized findings for weekly lab meetings.", skills: ["behavioral", "surveys", "synthesis", "dataQuality"] },
        { id: "maya-3", kind: "volunteer", title: "Peer wellness volunteer", detail: "Talked with students about stress and presented workshops in residence halls.", skills: ["presenting", "userInterviews"] },
      ],
    },
  },
  {
    id: "theo", tagline: "Interdisciplinary, and hard to describe in one line",
    profile: {
      name: "Theo", disciplines: ["envecon", "datascience"], exploring: true, goals: ["strategy", "sustainability"],
      interests: ["sustainability", "strategy", "technology", "data"], work: ["analyze", "strategize", "improve"],
      experiences: [
        { id: "theo-1", kind: "project", title: "Campus dining waste study", detail: "Weighed food waste over three weeks, built a spreadsheet model of cost and carbon and recommended smaller default portions.", skills: ["sustainability", "spreadsheets", "businessModeling", "processImprovement"] },
        { id: "theo-2", kind: "work", title: "City energy office intern", detail: "Prepared building energy data and presented a dashboard to department staff.", skills: ["dataviz", "dataQuality", "stakeholders", "presenting"] },
        { id: "theo-3", kind: "course", title: "Regression project on transit ridership", detail: "Modeled ridership against price and weather in R.", skills: ["statistics", "programming"] },
      ],
    },
  },
  {
    id: "ines", tagline: "Aiming at product management, unsure what counts",
    profile: {
      name: "Ines", disciplines: ["cogsci", "datascience"], exploring: false, goals: ["product", "ux"],
      interests: ["design", "ai", "behavior", "technology"], work: ["strategize", "interview", "design", "analyze"],
      experiences: [
        { id: "ines-1", kind: "project", title: "Study group matching app", detail: "Interviewed twelve classmates, prototyped in Figma and dropped the chat feature after testing showed nobody needed it.", skills: ["userInterviews", "prototyping", "productSense", "prioritization"] },
        { id: "ines-2", kind: "leadership", title: "Product club project lead", detail: "Led a team of five through a ten week project with a local nonprofit client.", skills: ["leadership", "stakeholders", "projectManagement"] },
        { id: "ines-3", kind: "course", title: "SQL analysis of music listening data", detail: "Wrote queries to compare listening sessions and charted the results.", skills: ["sql", "dataviz"] },
      ],
    },
  },
];
