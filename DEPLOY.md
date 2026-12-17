# Publicar o Clara na Vercel

O Clara usa Next.js, login Google e SQLite remoto no Turso (libSQL). O acesso é
restrito ao email do titular e a um segundo email opcional. A página inicial e
todas as APIs financeiras exigem uma sessão válida. Cabeçalhos de identidade
do antigo hosting Sites não são aceitos.

## Estado do preparo

- Vercel conectada; projeto `clara-financas` criado na equipe `TTZ` (`ttz4`).
- Node.js 24.x selecionado no projeto.
- Domínio reservado: `https://clara-financas-willian.vercel.app`.
- As variáveis do titular e da segunda conta estão configuradas em Production.
- Produção publicada: `https://clara-financas-willian.vercel.app`.
- PWA publicado pela CLI da Vercel em `dpl_3FrKTFLxp4kJmfenGhA6Ayp18pjK`, estado `READY`.
- As sete variáveis obrigatórias foram cadastradas pelo titular em Production.
- Migrações do Turso aplicadas com sucesso pela Vercel.
- [Configurar variáveis na Vercel](https://vercel.com/ttz4/clara-financas/settings/environment-variables).
- Callback Google a cadastrar:
  `https://clara-financas-willian.vercel.app/api/auth/callback/google`.

O vínculo local com o projeto foi salvo em `.vercel/project.json`, ignorado pelo
Git. O código deste checkout foi publicado pela CLI da Vercel. O
projeto ainda não está conectado ao GitHub para deploy automático. As alterações
locais ainda precisam de commit/push se for desejado guardar essa versão no GitHub.

Verificações concluídas: TypeScript, 230 testes automatizados, build de produção
e `npm run test:access` aprovados. O teste de produção confirmou duas sessões
autorizadas com dados privados separados, bloqueio anônimo, terceira conta,
sessões adulteradas e pedidos de outra origem. As migrações foram aplicadas
duas vezes em banco local de teste, sem duplicar o schema.

No site publicado, `/` redireciona visitantes para `/login`, a tela de login
retorna 200 e permite iniciar o Google OAuth. A API de estado e as mutações de
metas e faturas retornam 401 sem sessão. Cabeçalhos de identidade forjados
também retornam 401. O início de login retorna 302 para `accounts.google.com`
com o callback correto. A conclusão do primeiro login com a conta Google real
deve ser confirmada pelo titular no navegador.

O lockfile inclui as dependências opcionais exatas necessárias para `npm ci`
no Linux. A dependência transitiva `ws` está em versão corrigida; a auditoria
das dependências de produção retornou zero vulnerabilidades conhecidas.

## 1. Conectar a Vercel

Use a integração Vercel oferecida no Codex e autorize sua conta. Como alternativa,
acesse [Vercel](https://vercel.com/new) e importe o repositório
`uWillianG/PersonalFinances`. O projeto está dentro da pasta `clara` no workspace;
**Root Directory deve ser a pasta que contém este `package.json`**. Se o GitHub
mostrar os arquivos diretamente na raiz, mantenha `./`; se mostrar a pasta
`clara`, selecione `clara`.

Selecione Next.js, `npm ci` para instalação e `npm run build` para build.
Use Node.js 22.x ou 24.x. Reserve a URL estável de produção `https://NOME.vercel.app`.
O domínio não pode ser o endereço temporário de um deployment específico.

A autenticação atual do GitHub CLI nesta máquina precisa ser renovada se o
envio for feito por ele (`gh auth login`). Não é necessária para um deploy
direto pela integração ou pela Vercel CLI. Os arquivos locais precisam chegar
à Vercel; importar somente uma versão antiga do GitHub não inclui estas mudanças.

## 2. Criar o banco persistente

Crie sua conta no [Turso](https://app.turso.tech/) e um banco **libSQL** para o
Clara. Copie a URL `libsql://...` e crie um token de acesso do banco. É importante
escolher libSQL, compatível com Drizzle e as migrações SQLite atuais.

Cadastre `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN` nas variáveis de ambiente do
projeto Vercel em **Production**. Segredos nunca levam prefixo `NEXT_PUBLIC_`.
Use outro banco para Preview/Development, se desejar esses ambientes.

## 3. Configurar o login Google

Abra [Google Auth Platform](https://console.cloud.google.com/auth/overview),
crie/selecione um projeto e configure o aplicativo OAuth:

1. Em Branding, informe nome do aplicativo e emails de contato.
2. Em Audience, escolha External se forem contas pessoais. Durante Testing,
   adicione apenas seu email e o da segunda pessoa à lista de usuários de teste.
3. Em Clients, crie um cliente OAuth do tipo **Web application**.
4. Cadastre o URI de redirecionamento autorizado exato:
   `https://NOME.vercel.app/api/auth/callback/google`.
5. Para testar localmente, acrescente
   `http://localhost:5173/api/auth/callback/google`.
6. Copie Client ID e Client secret para `AUTH_GOOGLE_ID` e `AUTH_GOOGLE_SECRET`
   nas variáveis da Vercel.

A lista de usuários de teste do Google não substitui o bloqueio no servidor.
Quando mudar o domínio, atualize o callback no Google e `AUTH_URL` na Vercel.

## 4. Definir o titular e a segunda vaga

Configure estas variáveis no projeto Vercel:

| Variável | Valor |
| --- | --- |
| `AUTH_SECRET` | Segredo aleatório de pelo menos 32 caracteres |
| `AUTH_URL` | Origem HTTPS estável, por exemplo `https://NOME.vercel.app` |
| `AUTH_GOOGLE_ID` | Client ID do aplicativo Google |
| `AUTH_GOOGLE_SECRET` | Client secret do aplicativo Google |
| `CLARA_OWNER_EMAIL` | Um único email Google do titular |
| `CLARA_GUEST_EMAIL` | Um único email Google autorizado, ou vazio |
| `TURSO_DATABASE_URL` | URL do banco libSQL remoto |
| `TURSO_AUTH_TOKEN` | Token de acesso ao banco |

Para gerar `AUTH_SECRET`, execute localmente e guarde o resultado diretamente
nas variáveis da Vercel:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Não é preciso enviar senhas ou segredos no chat. Para liberar a segunda pessoa,
preencha `CLARA_GUEST_EMAIL` e faça um novo deploy. Para revogar, apague esse
valor e faça novo deploy; a versão atualizada também recusa sessões anteriores.
Não exponha versões antigas ainda acessíveis: exclua os deployments anteriores
ou mantenha-os protegidos na Vercel ao revogar/substituir um usuário.

Não há cadastro público. Cada email aceita uma única conta Google com email
verificado. O titular pode deixar a segunda vaga vazia até decidir quem liberar.
O vínculo de casal dentro do app é separado e só compartilha os dados marcados
manualmente. Cada conta continua dona dos próprios lançamentos.

## 5. Aplicar migrações, validar e publicar

Copie `.env.example` para `.env.local` e preencha os mesmos valores de produção
localmente, ou injete-os pelo ambiente. `.env.local` está no `.gitignore`.
Os comandos abaixo são executados na pasta deste arquivo:

```powershell
npm ci
npm run deploy:check
npm run db:migrate
npm run typecheck
npm test
npm run build
```

`deploy:check` verifica presença e formato sem mostrar segredos. Não testa a
validade das credenciais nos provedores. `db:migrate` aplica apenas migrações
pendentes e mantém o histórico no banco; execute novamente para conferir
idempotência. Migrações não são executadas por requisição. Na Vercel, o comando
`npm run build:vercel` valida o ambiente e aplica as migrações pendentes antes
do build de produção. Qualquer falha impede a publicação. Esse caminho usa as
credenciais diretamente na Vercel, sem copiá-las para a máquina local.

Depois publique pela integração Vercel. Se usar a CLI:

```powershell
npx vercel login
npx vercel link
npx vercel --prod
```

Confira que a conta titular entra, uma terceira conta é recusada, um visitante
sem sessão é enviado para `/login` e `/api/state` retorna 401 sem sessão.
Teste a segunda conta no outro iPhone e confirme que os lançamentos
pessoais ficam privados.

## Dados do ambiente anterior

O banco do Sites/Cloudflare e o novo banco Turso são independentes. Este preparo
não transfere dados já existentes nem vincula automaticamente os antigos IDs
ChatGPT às contas Google. Se houver dados reais a preservar, faça um backup e
planeje a migração com mapeamento de titular antes de usar o novo banco.

## Desenvolvimento local isolado

Para não tocar no banco de produção, use `TURSO_DATABASE_URL=file:data/clara.db`,
deixe o token vazio e execute `npm run db:migrate`. O login local continua usando
Google OAuth; não existe login fictício disponível no aplicativo.

```powershell
npm run dev
```

O servidor inicia em `http://localhost:5173`. O login real requer as variáveis
Google e o callback local. Os testes unitários/SQLite usam somente dados sintéticos.
Os testes E2E antigos que dependem de `/signin-with-chatgpt` pertencem ao ambiente
Sites e precisam de adaptação para sessões Google; não são validação deste deploy.

Referências: [Vercel CLI](https://vercel.com/docs/projects/deploy-from-cli),
[Google no Auth.js](https://authjs.dev/getting-started/providers/google) e
[Turso/libSQL](https://docs.turso.tech/sdk/ts/reference).
