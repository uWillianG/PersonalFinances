import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { getCurrentUser } from "@/lib/auth";
import "../login/login.css";

export const dynamic = "force-dynamic";

export default async function Logout() {
  if (!await getCurrentUser()) redirect("/login");
  return <main className="login-shell"><section className="login-card">
    <h1>Sair do Clara?</h1>
    <p>Seus dados ficam salvos para quando você voltar.</p>
    <form action={async () => {
      "use server";
      await signOut({ redirectTo: "/login" });
    }}><button type="submit" className="login-button">Sair da minha conta</button></form>
    <Link className="login-back" href="/">Continuar no Clara</Link>
  </section></main>;
}
