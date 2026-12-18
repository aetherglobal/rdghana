import type { Access, CollectionBeforeValidateHook, CollectionConfig, FieldAccess } from "payload";

const isAdmin = ({ req }: Parameters<FieldAccess>[0]): boolean => req.user?.role === "admin";

const adminOnly: Access = ({ req }) => req.user?.role === "admin";

const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  return user.role === "admin" || { id: { equals: user.id } };
};

/**
 * A new password ends every session except the one making the change. Payload's
 * reset-password flow calls this without `originalDoc` and ignores the return value,
 * so `data` is mutated in place.
 */
const endSessionsOnPasswordChange: CollectionBeforeValidateHook = ({ data, operation, originalDoc, req }) => {
  const passwordChanged = operation === "update" && (!originalDoc || Boolean(data?.password));
  if (!data || !passwordChanged) return data;
  const user = req.user;
  const isSelf = Boolean(originalDoc && user && originalDoc.id === user.id);
  const sid = user && "_sid" in user ? user._sid : undefined;
  data.sessions = isSelf ? (user?.sessions ?? []).filter((s) => s.id === sid) : [];
  return data;
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  access: {
    create: adminOnly,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: adminOnly,
    unlock: adminOnly,
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "role"],
  },
  hooks: {
    beforeValidate: [endSessionsOnPasswordChange],
  },
  fields: [
    {
      name: "name",
      type: "text",
    },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        { label: "Administrator", value: "admin" },
        { label: "Editor", value: "editor" },
      ],
      access: { create: isAdmin, update: isAdmin },
      admin: {
        description: "Administrators manage user accounts. Editors manage content only.",
      },
      hooks: {
        beforeChange: [
          async ({ operation, req, value }) => {
            if (operation !== "create") return value;
            const { totalDocs } = await req.payload.count({ collection: "users", req });
            return totalDocs === 0 ? "admin" : value;
          },
        ],
      },
    },
  ],
};
