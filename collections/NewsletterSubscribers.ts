import type { CollectionConfig, Endpoint } from "payload";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Public sign-up. Only the email is taken from the caller, consent is mandatory, and the
 * response is the same whether or not the address is already subscribed.
 */
const subscribe: Endpoint = {
  path: "/subscribe",
  method: "post",
  handler: async (req) => {
    const body: unknown = await req.json?.().catch(() => null);
    const input = body && typeof body === "object" ? body : {};
    const email =
      "email" in input && typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const consent = "consent" in input && input.consent === true;
    if (!consent || email.length > 254 || !EMAIL.test(email)) {
      return Response.json({ ok: false }, { status: 400 });
    }

    const { totalDocs } = await req.payload.count({
      collection: "newsletter-subscribers",
      where: { email: { equals: email } },
    });
    if (totalDocs === 0) {
      await req.payload.create({ collection: "newsletter-subscribers", data: { email, consent } });
    }
    return Response.json({ ok: true });
  },
};

export const NewsletterSubscribers: CollectionConfig = {
  slug: "newsletter-subscribers",
  labels: { singular: "Subscriber", plural: "Newsletter Subscribers" },
  access: {
    create: ({ req }) => Boolean(req.user),
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  endpoints: [subscribe],
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "consent", "createdAt"],
    group: "Content",
  },
  fields: [
    {
      name: "email",
      type: "email",
      required: true,
      unique: true,
      index: true,
    },
    {
      name: "consent",
      type: "checkbox",
      label: "Agreed to receive marketing communications",
      defaultValue: false,
    },
  ],
};
