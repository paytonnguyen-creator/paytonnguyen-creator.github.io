import { LIMITS, type Experience } from "../domain/schema";
import type { ExperienceKind } from "../domain/taxonomy";
import { suggestSkills } from "./evidence";

/* Reads pasted résumé text on the device and proposes experiences. Nothing is
 * stored until the person confirms, and the pasted text itself is never kept. */

const SECTIONS: [RegExp, ExperienceKind | "skip"][] = [
  [/^(education|coursework|relevant coursework|skills|technical skills|interests|awards|honors|languages|certifications|summary|objective|references)\b/i, "skip"],
  [/^(research)( experience)?$/i, "research"],
  [/^((selected |academic |personal )?projects)$/i, "project"],
  [/^(leadership|activities|extracurricular)/i, "leadership"],
  [/^(volunteer|community)/i, "volunteer"],
  [/^((work |professional |relevant )?experience|employment)$/i, "work"],
];
const BULLET = /^[\s]*[•●▪◦‣∙*\-–—]\s+/;
const CONTACT = /[\w.+-]+@[\w-]+\.[\w.]+|(\+?\d[\d\s().-]{8,}\d)|https?:\/\/\S+|\b(linkedin|github)\.com\S*/gi;
const DATES = /\b((jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(19|20)\d{2}\b(\s*[-–—]+\s*(((jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(19|20)\d{2}|present|current))?/gi;

const tidy = (s: string) => s.replace(CONTACT, " ").replace(DATES, " ").replace(/\s+/g, " ").replace(/^[\s|,;:–—-]+|[\s|,;:–—-]+$/g, "");

export function parseResume(text: string): Omit<Experience, "id">[] {
  const blocks: { kind: ExperienceKind; title: string; lines: string[] }[] = [];
  let kind: ExperienceKind | "skip" = "work";
  let current: (typeof blocks)[number] | null = null;
  for (const line of text.slice(0, 20000).split(/\r?\n/)) {
    if (!line.trim()) continue;
    const bare = line.trim().replace(/[:\s]+$/, "");
    const section = bare.length < 40 ? SECTIONS.find(([re]) => re.test(bare)) : undefined;
    if (section) { kind = section[1]; current = null; continue; }
    if (kind === "skip") continue;
    if (BULLET.test(line)) { current?.lines.push(tidy(line.replace(BULLET, ""))); continue; }
    const title = tidy(bare);
    if (title.length < 3) continue;
    // A second heading line before any bullet is usually the organization or place.
    if (current && current.lines.length === 0 && title.length < 60) { if (current.title.length + title.length < LIMITS.title - 2) current.title += `, ${title}`; continue; }
    if (title.length > 100) { current?.lines.push(title); continue; }
    current = { kind, title: title.slice(0, LIMITS.title), lines: [] };
    blocks.push(current);
  }
  return blocks.filter((b) => b.lines.length > 0).map((b) => {
    const detail = b.lines.join(" ").slice(0, LIMITS.detail);
    return { kind: b.kind, title: b.title.slice(0, LIMITS.title), detail, skills: suggestSkills(`${b.title} ${detail}`) };
  }).slice(0, LIMITS.experiences);
}
