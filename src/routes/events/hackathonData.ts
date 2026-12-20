export type HackathonMode = "Online" | "Offline" | "Hybrid";

export interface Hackathon {
  title: string;
  organiser: string;
  deadline: string;
  type: HackathonMode;
  link: string;
  prizePool?: string;
}

export async function loadHackathons(): Promise<Hackathon[]> {
  const response = await fetch("/api/hackathons", { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load the hackathon calendar.");
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) throw new Error("The hackathon calendar response was invalid.");
  return payload as Hackathon[];
}
