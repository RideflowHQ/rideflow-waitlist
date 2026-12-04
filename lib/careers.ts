import { ASSESSMENT_APP_URL } from "@/lib/content/site";

export type CareerWorkMode = "ON_SITE" | "HYBRID" | "REMOTE";
export type CareerEmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP";

export type CareerOpeningSummary = {
  id: string;
  slug: string;
  title: string;
  department?: string | null;
  location?: string | null;
  workMode?: CareerWorkMode | null;
  employmentType?: CareerEmploymentType | null;
  summary?: string | null;
  postedAt: string | null;
  closesAt?: string | null;
  assessment?: { durationMinutes?: number | null } | null;
};

export type CareerOpeningDetail = CareerOpeningSummary & {
  description?: string | null;
};

export type CareerOpeningList = {
  items: CareerOpeningSummary[];
};

function careersApiOrigin(): string {
  const base =
    process.env.RIDEFLOW_API_BASE ?? process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
  return base.replace(/\/+$/, "").replace(/\/api$/, "");
}

async function careersGet<T>(path: string): Promise<T | null> {
  const origin = careersApiOrigin();
  if (!origin) return null;

  try {
    const res = await fetch(`${origin}/api/public/careers${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;

    const json = (await res.json()) as { data?: T } | null;
    return json && typeof json === "object" && "data" in json
      ? (json.data ?? null)
      : null;
  } catch {
    return null;
  }
}

export async function getCareerOpenings(): Promise<CareerOpeningSummary[]> {
  const data = await careersGet<CareerOpeningList>("/openings");
  return data?.items ?? [];
}

export async function getCareerOpeningBySlug(
  slug: string,
): Promise<CareerOpeningDetail | null> {
  const clean = slug.trim();
  if (!clean) return null;
  return careersGet<CareerOpeningDetail>(
    `/openings/${encodeURIComponent(clean)}`,
  );
}

/** Apply form lives on the assessment app; this site only deep-links with openingId. */
export function assessmentApplyUrl(openingId: string): string {
  const url = new URL("/apply", `${ASSESSMENT_APP_URL}/`);
  url.searchParams.set("openingId", openingId);
  return url.toString();
}

const WORK_MODE_LABEL: Record<CareerWorkMode, string> = {
  ON_SITE: "On-site",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

const EMPLOYMENT_LABEL: Record<CareerEmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

export function formatWorkMode(value?: string | null): string | null {
  if (!value) return null;
  return WORK_MODE_LABEL[value as CareerWorkMode] ?? value;
}

export function formatEmploymentType(value?: string | null): string | null {
  if (!value) return null;
  return EMPLOYMENT_LABEL[value as CareerEmploymentType] ?? value;
}

export function formatCareerDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function careerMetaBits(opening: CareerOpeningSummary): string[] {
  return [
    opening.department,
    opening.location,
    formatWorkMode(opening.workMode),
    formatEmploymentType(opening.employmentType),
    opening.assessment?.durationMinutes
      ? `${opening.assessment.durationMinutes} min assessment`
      : null,
  ].filter((bit): bit is string => Boolean(bit && bit.trim()));
}
