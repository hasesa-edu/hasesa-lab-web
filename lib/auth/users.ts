import { db, schema } from "@/lib/db/client";
import { eq } from "drizzle-orm";
import type { Locale } from "@/lib/i18n";
import { accessFrom, type AccessLevel } from "@/lib/access-rules";

const VALID_LOCALES = new Set<string>(["en"]);
const MAX_TEXT = 120;

function capStr(v: unknown, max = MAX_TEXT): string | undefined {
  if (typeof v !== "string") return undefined;
  return v.trim().slice(0, max);
}

export type UserDTO = {
  id: string;
  email: string;
  displayName: string;
  language: Locale;
  region?: string | null;
  school?: string | null;
  under18: boolean;
  extendedRetention: boolean;
  avatarUrl: string | null;
  /** ISO timestamp the Academy enrolment ends, or null if never enrolled. */
  paidUntil: string | null;
  role: "student" | "guide";
  /** signed-in, enrolled or guide. */
  access: Exclude<AccessLevel, "public">;
};

export async function getUserDTO(userId: string): Promise<UserDTO | null> {
  const rows = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (!rows.length) return null;
  const u = rows[0];

  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    language: u.language as Locale,
    region: u.region,
    school: u.school,
    under18: u.under18,
    extendedRetention: u.extendedRetention,
    avatarUrl: u.avatarUrl,
    paidUntil: u.paidUntil ? u.paidUntil.toISOString() : null,
    role: u.role === "guide" ? "guide" : "student",
    access: accessFrom(u).level as Exclude<AccessLevel, "public">,
  };
}

export async function updateUserProfile(
  userId: string,
  patch: {
    language?: Locale;
    region?: string;
    school?: string;
    extendedRetention?: boolean;
  }
) {
  const set: Record<string, unknown> = {};
  if (patch.language !== undefined && VALID_LOCALES.has(patch.language as string)) {
    set.language = patch.language;
  }
  if (patch.region !== undefined) set.region = capStr(patch.region) ?? null;
  if (patch.school !== undefined) set.school = capStr(patch.school) ?? null;
  if (patch.extendedRetention !== undefined) set.extendedRetention = !!patch.extendedRetention;
  if (Object.keys(set).length === 0) return;
  await db.update(schema.users).set(set).where(eq(schema.users.id, userId));
}
