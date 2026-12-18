import type { Access, CollectionConfig } from "payload";
import { isListed } from "@/lib/careers-rules";

/** Hides job description PDFs from the public unless a listed vacancy uses them. */
// ponytail: loads every vacancy per anonymous PDF request or media listing; add a `public` flag to media if that gets slow
const read: Access = async ({ data, isReadingStaticFile, req }) => {
  if (req.user) return true;
  if (isReadingStaticFile && !/\.pdf$/i.test(String(data?.filename ?? ""))) return true;

  const { docs } = await req.payload.find({
    collection: "job-openings",
    depth: 0,
    pagination: false,
    select: { status: true, publishedDate: true, applicationDeadline: true, jobDescriptionPdf: true },
    req,
  });
  const now = new Date();
  const hidden = new Set<number>();
  const shown = new Set<number>();
  for (const job of docs) {
    if (typeof job.jobDescriptionPdf !== "number") continue;
    (isListed(job, now) ? shown : hidden).add(job.jobDescriptionPdf);
  }
  const ids = [...hidden].filter((id) => !shown.has(id));
  return ids.length ? { id: { not_in: ids } } : true;
};

export const Media: CollectionConfig = {
  slug: "media",
  access: {
    read,
  },
  upload: {
    mimeTypes: ["image/*", "application/pdf"],
  },
  fields: [
    {
      name: "alt",
      type: "text",
    },
  ],
};
