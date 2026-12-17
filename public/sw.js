// Only handle opening Clara. Never cache private pages or intercept OAuth and API calls.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !["/", "/login"].includes(url.pathname)) return;

  event.respondWith(fetch(request).catch(() => new Response(
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Clara sem conexão</title>
    <style>body{display:grid;place-items:center;margin:0;min-height:100dvh;background:#f4f8f6;color:#144e43;font:1rem system-ui;text-align:center}
    main{padding:2rem}a{display:inline-block;padding:1rem;border-radius:.75rem;background:#144e43;color:white;text-decoration:none}</style>
    <main><h1>Clara sem conexão</h1><p>Verifique sua internet para acessar suas finanças.</p>
    <a href="/">Tentar novamente</a></main></html>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  )));
});
