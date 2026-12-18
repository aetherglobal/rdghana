import type { Where } from "payload";

export const GHANA_TZ = "Africa/Accra";

/** Calendar day (YYYY-MM-DD) of an instant in Ghana time. */
export function accraDay(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-CA", { timeZone: GHANA_TZ });
}

export interface ListingCandidate {
  status: string;
  publishedDate?: string | null;
  applicationDeadline?: string | null;
}

/** Whether a vacancy belongs in the public listing at `now`. */
export function isListed(job: ListingCandidate, now: Date): boolean {
  if (job.status !== "open") return false;
  if (job.publishedDate && new Date(job.publishedDate) > now) return false;
  if (job.applicationDeadline && accraDay(job.applicationDeadline) < accraDay(now)) return false;
  return true;
}

/** Query form of `isListed`, for access control. Ghana is UTC+0 all year, so its day starts at 00:00Z. */
export function listedWhere(now: Date): Where {
  return {
    and: [
      { status: { equals: "open" } },
      {
        or: [
          { publishedDate: { exists: false } },
          { publishedDate: { less_than_equal: now.toISOString() } },
        ],
      },
      {
        or: [
          { applicationDeadline: { exists: false } },
          { applicationDeadline: { greater_than_equal: `${accraDay(now)}T00:00:00.000Z` } },
        ],
      },
    ],
  };
}
