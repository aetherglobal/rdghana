import { APIError, type Access, type CollectionBeforeOperationHook, type CollectionConfig, type Where } from "payload";
import sharp from "sharp";
import { isListed } from "@/lib/careers-rules";

/** Total pixels across all frames. Decoding needs about 4 bytes per pixel. */
const MAX_PIXELS = 50_000_000;

/** Runs before access control, so the decoder must not see files from anonymous callers. */
const rejectHugeImages: CollectionBeforeOperationHook = async ({ args, req }) => {
  const file = req.file;
  if (!req.user || !file?.mimetype.startsWith("image/")) return args;
  const meta = await sharp(file.tempFilePath || file.data, { limitInputPixels: false })
    .metadata()
    .catch(() => null);
  if (meta && meta.format !== "svg" && meta.width * meta.height * (meta.pages ?? 1) > MAX_PIXELS) {
    throw new APIError("This image is too large. Use one under 50 megapixels.", 400, null, true);
  }
  return args;
};

/**
 * Matches every file. File requests must get a filter, not `true`: only then does Payload load
 * the record itself. With `true` the S3 plugin queries the library as the visitor and is refused.
 */
const ANY_FILE: Where = { id: { exists: true } };

/**
 * Visitors can open a file by its URL but cannot list or query the library. Job description
 * PDFs open only while a listed vacancy uses them.
 */
// ponytail: loads every vacancy per anonymous PDF request; add a `public` flag to media if that gets slow
const read: Access = async ({ data, isReadingStaticFile, req }) => {
  if (req.user) return true;
  if (!isReadingStaticFile) return false;
  if (!/\.pdf$/i.test(String(data?.filename ?? ""))) return ANY_FILE;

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
  return ids.length ? { id: { not_in: ids } } : ANY_FILE;
};

export const Media: CollectionConfig = {
  slug: "media",
  access: {
    read,
  },
  hooks: {
    beforeOperation: [rejectHugeImages],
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
