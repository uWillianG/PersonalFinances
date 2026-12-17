import FinanceApp from "./finance-app";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <FinanceApp signedIn displayName={user.displayName} />
  );
}
