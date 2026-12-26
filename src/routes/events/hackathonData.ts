export type HackathonMode = "Online" | "Offline" | "Hybrid";

export interface Hackathon {
  title: string;
  organiser: string;
  deadline: string;
  type: HackathonMode;
  link: string;
  prizePool?: string;
}

const CSV_PATH = "/Hacakathon_calendar_date_name - Sheet1.csv";

export const december2026Hackathons: Hackathon[] = [];

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  fields.push(current.trim());
  return fields;
}

function normalizeDate(raw: string): string | null {
  const trimmed = raw.trim();
  const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, "0");
    const month = dmyMatch[2].padStart(2, "0");
    const yearNum = Number(dmyMatch[3]);
    const year = yearNum < 100 ? 2000 + yearNum : yearNum;
    return `${year}-${month}-${day}`;
  }
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return trimmed;
  }
  return null;
}

function normalizeMode(raw?: string): HackathonMode {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "offline") return "Offline";
  if (value === "hybrid") return "Hybrid";
  return "Online";
}

function normalizeRegistrationUrl(raw?: string): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

function parseHackathonsCsv(csvText: string): Hackathon[] {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const deadlineIdx = headers.findIndex(
    (h) => h.includes("deadline") || h.includes("date"),
  );
  const nameIdx = headers.findIndex(
    (h) => h.includes("name") || h.includes("title"),
  );
  const organiserIdx = headers.findIndex(
    (h) => h.includes("organiser") || h.includes("organizer"),
  );
  const typeIdx = headers.findIndex(
    (h) => h.includes("type") || h.includes("mode"),
  );
  const linkIdx = headers.findIndex(
    (h) => h.includes("link") || h.includes("url") || h.includes("register"),
  );
  const prizeIdx = headers.findIndex((h) => h.includes("prize"));

  const items: Hackathon[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    const rawDeadline = cols[deadlineIdx >= 0 ? deadlineIdx : 0] ?? "";
    const title = cols[nameIdx >= 0 ? nameIdx : 1] ?? "";
    const deadline = normalizeDate(rawDeadline);

    if (!deadline || !title) continue;

    items.push({
      title,
      organiser: organiserIdx >= 0 && cols[organiserIdx] ? cols[organiserIdx] : "",
      deadline,
      type: normalizeMode(typeIdx >= 0 ? cols[typeIdx] : undefined),
      link: linkIdx >= 0 ? normalizeRegistrationUrl(cols[linkIdx]) : "",
      prizePool: prizeIdx >= 0 && cols[prizeIdx] ? cols[prizeIdx] : undefined,
    });
  }

  return items;
}

export async function loadHackathons(): Promise<Hackathon[]> {
  try {
    const response = await fetch(encodeURI(CSV_PATH), { cache: "no-store" });
    if (!response.ok) return december2026Hackathons;
    const text = await response.text();
    return parseHackathonsCsv(text);
  } catch {
    return december2026Hackathons;
  }
}
