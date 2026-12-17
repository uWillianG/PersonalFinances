const required = ["AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET", "AUTH_URL",
  "CLARA_OWNER_EMAIL", "TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN"];
const problems = required.filter((key) => !process.env[key]?.trim()).map((key) => `Falta ${key}.`);
if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length < 32) problems.push("AUTH_SECRET deve ter ao menos 32 caracteres aleatórios.");
for (const key of ["CLARA_OWNER_EMAIL", "CLARA_GUEST_EMAIL"]) {
  if (process.env[key] && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(process.env[key].trim())) problems.push(`${key} deve conter um único email válido.`);
}
if (process.env.AUTH_URL) {
  try {
    const url = new URL(process.env.AUTH_URL);
    if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash || url.username || url.password) throw new Error();
  } catch { problems.push("AUTH_URL deve ser a origem HTTPS de produção, sem caminho ou parâmetros."); }
}
if (process.env.TURSO_DATABASE_URL && !/^(libsql|https):\/\//.test(process.env.TURSO_DATABASE_URL)) problems.push("Use um banco Turso remoto em produção.");
if (problems.length) {
  for (const problem of problems) console.error(problem);
  process.exitCode = 1;
} else {
  console.log("Configuração de produção presente. Valores secretos não são exibidos.");
  console.log("Confira no Google o callback: AUTH_URL + /api/auth/callback/google");
  console.log(process.env.CLARA_GUEST_EMAIL ? "Duas contas autorizadas." : "Somente o titular autorizado; segunda vaga disponível.");
}
