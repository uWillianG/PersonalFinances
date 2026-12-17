import { auth } from "@/auth";
import { isAllowedEmail, normalizeEmail } from "./access-policy";

export type AppUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
};

export function isLoginConfigured(): boolean {
  return !!(process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID &&
    process.env.AUTH_GOOGLE_SECRET && normalizeEmail(process.env.CLARA_OWNER_EMAIL));
}

export async function getCurrentUser(): Promise<AppUser | null> {
  if (!isLoginConfigured()) return null;
  const session = await auth();
  const email = normalizeEmail(session?.user?.email);
  if (!session?.user?.id || !email || !isAllowedEmail(email, process.env)) return null;
  return {
    userId: session.user.id,
    email,
    fullName: session.user.name ?? null,
    displayName: session.user.name || email,
  };
}
