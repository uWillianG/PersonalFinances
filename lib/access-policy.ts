type AccessSettings = {
  [key: string]: string | undefined;
  CLARA_OWNER_EMAIL?: string;
  CLARA_GUEST_EMAIL?: string;
};

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email) ? email : null;
}

// Two individual settings, never a public signup or an expandable allowlist.
// An absent/invalid owner disables access for everyone, including the guest.
export function isAllowedEmail(email: unknown, settings: AccessSettings): boolean {
  const owner = normalizeEmail(settings.CLARA_OWNER_EMAIL);
  const candidate = normalizeEmail(email);
  if (!owner || !candidate) return false;
  return candidate === owner || candidate === normalizeEmail(settings.CLARA_GUEST_EMAIL);
}

export function isAllowedGoogleProfile(
  provider: string | undefined,
  profile: { sub?: unknown; email?: unknown; email_verified?: unknown } | undefined,
  settings: AccessSettings,
): boolean {
  return provider === "google" &&
    typeof profile?.sub === "string" && profile.sub.length > 0 &&
    profile.email_verified === true && isAllowedEmail(profile.email, settings);
}
