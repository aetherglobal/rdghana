import path from "path";
import { fileURLToPath } from "url";
import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

const pdf = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "assets/PartnershipDevelopment_RDGhana_Flyer.pdf",
);
const TITLE = "Partnership Development & Management";

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const existing = await payload.find({
    collection: "job-openings",
    where: { title: { equals: TITLE } },
    limit: 1,
    req,
  });
  if (existing.docs.length) return;
  const media = await payload.create({
    collection: "media",
    data: { alt: `${TITLE} job description` },
    filePath: pdf,
    req,
  });
  await payload.create({
    collection: "job-openings",
    data: {
      title: TITLE,
      status: "open",
      featured: true,
      company: "RD Ghana Limited",
      location: "Ghana",
      department: "Business Development & Partnerships",
      shortDescription:
        "Identify partners, build relationships and grow alliances — managing the partnership lifecycle from onboarding to collaboration and growth. Requires 1+ year in B2B partnership and alliance management and an established partner network; Mandarin speakers preferred. Competitive base salary and performance bonus.",
      applicationEmail: "hr_recruitment@rd.group",
      displayOrder: 1,
      jobDescriptionPdf: media.id,
    },
    req,
  });
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: "job-openings", where: { title: { equals: TITLE } }, req });
}
