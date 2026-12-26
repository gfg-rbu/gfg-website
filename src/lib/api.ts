const DEFAULT_API_BASE_URL = "https://gfg-admin-fork.vercel.app";
const DEFAULT_TIMEOUT_MS = 10_000;

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL
).replace(/\/+$/, "");

/**
 * Browser requests use the same-origin Next.js rewrite (`/api/gfg/*`) because
 * the backend does not currently return Access-Control-Allow-Origin headers.
 * Server-side calls hit the configured base URL directly.
 */
function resolveApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (typeof window !== "undefined") {
    return `/api/gfg${normalizedPath.replace(/^\/api/, "")}`;
  }
  return `${API_BASE_URL}${normalizedPath}`;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface ApiEventPricingTier {
  isPaid: boolean;
  fee: number;
}

export interface ApiEvent {
  _id: string;
  name: string;
  description: string;
  shortDescription?: string;
  startDate: string;
  endDate?: string;
  venue?: string;
  type?: string;
  theme?: string;
  image?: string;
  gallery?: string[];
  teamSize?: {
    min: number;
    max: number;
  };
  pricing?: {
    rbu?: ApiEventPricingTier;
    intercollege?: ApiEventPricingTier;
  };
  registrationFee?: number;
  registrationsCount?: number;
  registrationStatus?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventsQuery {
  status?: string;
  order?: string;
  limit?: number;
  page?: number;
  upcoming?: boolean;
}

export interface EventsResponse {
  success: boolean;
  events: ApiEvent[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface EventDetailResponse {
  success: boolean;
  event: ApiEvent;
}

export interface ApiTeamMember {
  _id?: string;
  firstname: string;
  lastname?: string;
  role?: string;
  photo?: string | null;
  githubUrl?: string;
  linkedinUrl?: string;
  svgvector?: string;
  backgroundColor?: string | null;
  note?: string;
}

export interface ApiTeamDomain {
  _id?: string;
  name: string;
  members: ApiTeamMember[];
}

export interface TeamsResponse {
  success: boolean;
  domains: ApiTeamDomain[];
}

export interface ContactPayload {
  name: string;
  email: string;
  title: string;
  description: string;
}

export interface ContactResponse {
  success?: boolean;
  message?: string;
}

function extractErrorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    if (typeof record.message === "string" && record.message.trim()) {
      return record.message.trim();
    }
    if (typeof record.error === "string" && record.error.trim()) {
      return record.error.trim();
    }
  }
  return fallback;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  try {
    const headers = new Headers(options.headers);
    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(resolveApiUrl(path), {
      ...options,
      headers,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    let data: unknown = null;

    if (contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    } else {
      const text = await response.text().catch(() => "");
      data = text ? { message: text } : null;
    }

    if (!response.ok) {
      const fallback = `Request failed (${response.status} ${response.statusText || "Error"}).`;
      throw new ApiError(extractErrorMessage(data, fallback), response.status);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      if (externalSignal?.aborted) {
        throw error;
      }
      throw new ApiError("The request timed out. Please try again.", 408);
    }
    throw new ApiError(
      error instanceof Error && error.message
        ? error.message
        : "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export function formatMemberName(member: Pick<ApiTeamMember, "firstname" | "lastname">): string {
  return [member.firstname, member.lastname]
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(" ");
}

export function getMemberInitials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("") || "GF";
}

export function getEvents(query: EventsQuery = {}, signal?: AbortSignal): Promise<EventsResponse> {
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.order) params.set("order", query.order);
  if (typeof query.limit === "number") params.set("limit", String(query.limit));
  if (typeof query.page === "number") params.set("page", String(query.page));
  if (typeof query.upcoming === "boolean") params.set("upcoming", String(query.upcoming));

  const qs = params.toString();
  return apiRequest<EventsResponse>(`/api/event${qs ? `?${qs}` : ""}`, { signal });
}

export function getEventById(id: string, signal?: AbortSignal): Promise<EventDetailResponse> {
  return apiRequest<EventDetailResponse>(`/api/event/${encodeURIComponent(id)}`, { signal });
}

export function getTeams(domain?: string, signal?: AbortSignal): Promise<TeamsResponse> {
  const qs = domain ? `?domain=${encodeURIComponent(domain)}` : "";
  return apiRequest<TeamsResponse>(`/api/teams${qs}`, { signal });
}

export function getLeaders(signal?: AbortSignal): Promise<TeamsResponse> {
  return apiRequest<TeamsResponse>("/api/leaders", { signal });
}

export function getMentors(signal?: AbortSignal): Promise<TeamsResponse> {
  return apiRequest<TeamsResponse>("/api/mentors", {
    method: "GET",
    cache: "no-store",
    signal,
  });
}

export function getExecutiveMembers(signal?: AbortSignal): Promise<TeamsResponse> {
  return apiRequest<TeamsResponse>("/api/executive-members", {
    method: "GET",
    cache: "no-store",
    signal,
  });
}

export function submitContact(payload: ContactPayload, signal?: AbortSignal): Promise<ContactResponse> {
  return apiRequest<ContactResponse>("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
    signal,
  });
}
