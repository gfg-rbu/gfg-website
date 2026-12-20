import { readFile } from "node:fs/promises";
import path from "node:path";
import * as XLSX from "xlsx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type HackathonMode = "Online" | "Offline" | "Hybrid";
type HackathonRecord = {
  title: string;
  organiser: string;
  deadline: string;
  type: HackathonMode;
  link: string;
  prizePool?: string;
};

const workbookPath = path.join(process.cwd(), "data", "hackathons.xlsx");
const text = (value: unknown) => (value == null ? "" : String(value).trim());
const headers = {
  title: ["title", "hackathon", "name"],
  organiser: ["organiser", "organizer", "organisation", "organization"],
  deadline: ["deadline", "date", "registration deadline"],
  type: ["type", "mode", "format"],
  link: ["link", "url", "registration link"],
  prizePool: ["prize pool", "prizepool", "prize"],
} as const;

function toDeadline(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    if (!date) return null;
    return `${date.y}-${String(date.m).padStart(2, "0")}-${String(date.d).padStart(2, "0")}`;
  }
  const raw = text(value);
  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const dmy = raw.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
  const parts = iso ? [Number(iso[1]), Number(iso[2]), Number(iso[3])] : dmy ? [Number(dmy[3]), Number(dmy[2]), Number(dmy[1])] : null;
  if (!parts) return null;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function readHackathons(buffer: Buffer): HackathonRecord[] {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return [];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "", raw: true });
  const accepted: HackathonRecord[] = [];
  const seen = new Set<string>();

  for (const row of rows) {
    const normalized = new Map(Object.entries(row).map(([key, value]) => [key.trim().toLowerCase(), value]));
    const get = (names: readonly string[]) => {
      const key = names.find((name) => normalized.has(name));
      return key ? normalized.get(key) : "";
    };
    const title = text(get(headers.title));
    const deadline = toDeadline(get(headers.deadline));
    const link = text(get(headers.link));
    const mode = text(get(headers.type)).toLowerCase();
    const type = mode ? mode[0].toUpperCase() + mode.slice(1) : "";
    if (!title || !deadline || !link || !/^https?:\/\//i.test(link) || !["Online", "Offline", "Hybrid"].includes(type)) continue;

    const key = `${title.toLowerCase()}|${deadline}|${link.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const organiser = text(get(headers.organiser)) || "Organiser TBA";
    const prizePool = text(get(headers.prizePool));
    accepted.push({ title, organiser, deadline, type: type as HackathonMode, link, ...(prizePool ? { prizePool } : {}) });
  }
  return accepted;
}

export async function GET() {
  try {
    const workbook = await readFile(workbookPath);
    return Response.json(readHackathons(workbook), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Hackathon calendar data is temporarily unavailable." }, { status: 500 });
  }
}
