import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { getCurrentUser, isLoginConfigured } from "@/lib/auth";
import "./login.css";
import { InstallHelp } from "../pwa";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getCurrentUser()) redirect("/");
  const { error } = await searchParams;
  const configured = isLoginConfigured();
  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <img src="/favicon.svg" width="52" height="52" alt="" />
        <span className="login-brand">clara.</span>
        <h1 id="login-title">Seu dinheiro, mais claro.</h1>
        <p>Entre para cuidar das suas finanças no seu espaço privado.</p>
        {error && <p className="login-message" role="alert">{error === "AccessDenied"
          ? "Esta conta não tem acesso. Use uma conta autorizada pelo titular."
          : "Não foi possível entrar. Tente novamente com sua conta Google."}</p>}
        {!configured && <p className="login-message" role="status">O acesso ainda está sendo configurado pelo titular.</p>}
        <form action={async () => {
          "use server";
          if (!isLoginConfigured()) redirect("/login");
          await signIn("google", { redirectTo: "/" });
        }}>
          <button className="login-button" disabled={!configured} type="submit">Entrar com Google</button>
        </form>
        <small>Acesso exclusivo ao titular e a uma pessoa autorizada.</small>
        <InstallHelp />
        <a className="manual-link" href="/manual.html" target="_blank" rel="noopener">
          Como usar o Clara ↗
        </a>
      </section>
    </main>
  );
}
