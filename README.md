# Clara

Finanças pessoais para duas pessoas, com uso principal pelo navegador do iPhone, valores em reais e mês de referência de São Paulo. A primeira versão ajuda a entender onde o dinheiro está indo, por meio de importações mensais e análises por categoria, estabelecimento e mês.

## Manual de uso

Abra [o manual interativo](public/manual.html) no navegador ou acesse `/manual.html` no servidor. O guia usa exemplos fictícios e funciona sem login. Na tela de entrada, use **Como usar o Clara**. Após entrar, abra **Mais → Manual de uso** no celular ou **Manual de uso** no cabeçalho do computador. Escolha um capítulo e toque em um passo para rever a demonstração. A impressão inclui o texto de todos os capítulos.

O [vídeo para iPhone](public/Clara-guia.mp4) mostra as telas reais do Clara com duas contas fictícias, marcações de toque, voz sintética em português brasileiro e legendas opcionais. O manual também oferece atalhos para assistir a partir de cada capítulo.

## Instalar no iPhone

Em cada iPhone, abra [o Clara](https://clara-financas-willian.vercel.app) no Safari. Toque em **Compartilhar** → **Adicionar à Tela de Início**. Ative **Abrir como App da Web** se a opção aparecer e toque em **Adicionar**. Abra o ícone Clara e entre com a conta Google autorizada daquela pessoa. O iPhone pode pedir um novo login mesmo que o Safari já esteja conectado.

No computador, acesse o mesmo endereço pelo navegador. A instalação é opcional. O Clara precisa de internet para consultar e salvar dados. Depois da primeira visita online, o app pode avisar quando estiver sem conexão ao abrir. O service worker não armazena páginas, extratos ou respostas da API.

Para testar o PWA com sessões sintéticas, execute `npm run build`, `npx playwright install webkit chromium` e `npm run test:access -- --pwa`. No Windows o teste usa o Chrome instalado ou o caminho em `CLARA_CHROME_EXECUTABLE_PATH`.

## Escopo da primeira versão

- Entradas, despesas, saldo consolidado, compras parceladas e análise mensal. O mês atual é o ponto de partida; outros meses aparecem conforme os arquivos importados.
- Cada pessoa entra com sua própria conta Google autorizada e importa seus próprios arquivos. Seus lançamentos pessoais ficam privados.
- O resumo pessoal inclui tudo que a própria pessoa pagou, inclusive despesas marcadas para o casal. A área do casal reúne os lançamentos que cada pessoa compartilhou manualmente, sem calcular reembolsos ou acertos e sem acrescentá-los novamente ao total pessoal.
- Contas bancárias, cartões de crédito e vale alimentação são fontes separadas. O vale participa dos totais e continua identificável pela origem, com recargas e gastos registrados.
- Importação de vários arquivos em um lote, extração e sugestão de categorias, prévia com período, quantidades, totais e possíveis duplicatas, seguida de confirmação. As pendências podem ser corrigidas; o compartilhamento com o casal é uma escolha posterior.
- Ao corrigir uma categoria, você pode ensinar uma regra para as próximas compras do mesmo estabelecimento. Categorias próprias são aceitas; as regras ficam em Contas e saldos e podem ser removidas. Não alteram automaticamente o compartilhamento com o casal.

Investimentos com cotações ou rentabilidade, conexão direta com bancos, Atalhos do iPhone e registro individual de cada compra ficam fora desta versão.

## Relatórios, orçamentos e calendário

**Relatórios** reúne gastos líquidos por estabelecimento, número de compras, ticket médio e comparação com o mês anterior. É possível buscar um estabelecimento, filtrar categorias, ordenar o ranking e abrir os lançamentos que compõem cada valor. Há visões de todos os próprios gastos, somente pessoais e compartilhados do casal, além da comparação mensal por categoria.

**Orçamentos** permite definir um limite por categoria e mês, acompanhar realizado, disponível e valor ultrapassado, editar/remover limites e copiar categorias ausentes do mês anterior sem sobrescrever os limites atuais. O orçamento pessoal considera apenas lançamentos não compartilhados. O orçamento do casal considera os compartilhados dos dois; os dois membros podem editar seus limites comuns.

**Calendário** organiza receitas, despesas e pagamentos de fatura recorrentes, pessoais ou compartilhados, com repetição semanal, mensal ou anual. Datas mensais como dia 31 usam o último dia dos meses mais curtos; recorrências anuais de 29 de fevereiro usam 28 de fevereiro quando necessário. É possível definir data final, pausar e retomar uma recorrência.

Compromissos são previsões. Confirmar pagamento/recebimento ou ignorar um vencimento altera somente o calendário, sem criar uma receita/despesa nem mexer no saldo. Vincular um lançamento utiliza um movimento já importado; um movimento só pode estar vinculado a uma ocorrência. Se uma importação for removida, a referência apagada deixa o compromisso novamente a conferir. Pagamentos de fatura aparecem separados das demais despesas para evitar somar duas vezes a compra e a quitação no planejamento.

A indicação de vencimento passado não significa confirmação de atraso: sem nova importação, o pagamento precisa ser conferido ou informado manualmente. Pausar uma recorrência mantém confirmações anteriores; remover o planejamento não apaga lançamentos importados. Planejamentos pessoais continuam privados e os conjuntos seguem o vínculo atual do casal.

No celular, Início, Relatórios, Importar e Orçamentos ficam na barra inferior. **Mais** dá acesso a Lançamentos, Calendário, Metas e caixinhas, Quanto reservar, Faturas, Nosso espaço e Contas e saldos.

## Faturas dos cartões

**Mais → Faturas** organiza os cartões próprios pelo mês de fatura escolhido na importação. As compras e os estornos permanecem na competência já informada; configurar o ciclo não redistribui o histórico. Fechamento e vencimento são datas previstas por cartão: dias inexistentes usam o último dia do mês, e fechamento igual ou posterior ao dia de vencimento fica no mês anterior. As datas efetivas do emissor podem variar.

O total pelos lançamentos é uma estimativa até ser conferido com o documento. Você pode informar o total efetivo ou voltar ao cálculo pelos lançamentos. Esse total não insere uma despesa; compras e estornos importados continuam sendo a base da análise de consumo. Diferenças, encargos e linhas ausentes precisam ser conferidos. O aplicativo não calcula juros, crédito rotativo ou transferência de dívida entre faturas automaticamente.

Vincule um pagamento já importado de uma conta bancária própria, com tipo **Pagamento de fatura**, à fatura correspondente. Um pagamento pode ser dividido entre faturas; a soma dos vínculos nunca supera seu valor. Repetir o mesmo vínculo atualiza a parcela atribuída, sem duplicá-la. O estado distingue total a conferir, em aberto, parcial e pago, mostrando créditos ou excedentes quando identificáveis. Uma data passada pede conferência e não comprova inadimplência.

Vincular ou desvincular não movimenta dinheiro nem altera o histórico financeiro. O vínculo só aponta qual obrigação foi quitada. Excluir uma importação que contém o pagamento remove seus vínculos e reabre a pendência. Para mudar o tipo de um pagamento vinculado ou reduzi-lo abaixo do valor usado, primeiro remova seus vínculos. Faturas são pessoais, mesmo quando alguma compra está compartilhada com o casal; os saldos privados do parceiro não são expostos.

A proteção automática em **Quanto reservar** considera as faturas pendentes até o mês analisado, incluindo meses anteriores, abatendo somente pagamentos explicitamente vinculados e já realizados na data de referência. Compromissos de fatura do calendário que ainda não têm vínculo continuam protegidos. Totais não conferidos e diferenças em relação às compras importadas aparecem como hipóteses a revisar. O ajuste manual da estimativa continua disponível. A [orientação do Banco Central sobre cartões](https://www.bcb.gov.br/meubc/faqs/s/cartao) ajuda a interpretar o demonstrativo; o aplicativo não substitui o documento do emissor.

## Saldos aceitos na importação e desfazer

Nas novas importações, o saldo de referência aceito na prévia é salvo na mesma operação do lote e dos lançamentos. Desfazer remove o lote e restaura a referência anterior quando ela ainda corresponde à alteração daquele lote. Ajustes manuais posteriores ficam preservados. O histórico também é ajustado ao remover lotes fora de ordem, para que uma exclusão posterior não recupere o saldo de um lote já removido.

Lotes anteriores a esse histórico não têm uma referência anterior recuperável. Ao removê-los, o Clara orienta conferir o saldo da conta. A demonstração reproduz a restauração apenas na memória do navegador.

## Metas e caixinhas

Crie metas pessoais ou do casal com nome, valor desejado e prazo opcional. Cada caixinha mostra o valor reservado, o que falta, o progresso e uma sugestão de aporte mensal calculada a partir do prazo. A sugestão divide o restante pelos meses de calendário, incluindo o mês atual e o mês do prazo; depois do prazo, mostra o restante como pendente. Essa área acompanha o histórico completo, independentemente do mês selecionado nas outras seções.

Aportes e resgates são registros manuais de uma reserva virtual: não fazem transferências, não criam lançamentos financeiros e não alteram os saldos das contas. O valor registrado deve corresponder ao dinheiro que você já separou; o Clara não verifica se ele está disponível no banco. O saldo consolidado também inclui benefícios, que têm restrições de uso, por isso ele não é apresentado como dinheiro livre para reservar ou investir.

Cada movimento guarda data, valor, observação opcional e quem o registrou. Um resgate não pode ultrapassar o valor reservado; tentativas repetidas do mesmo registro não duplicam o aporte. O histórico é preservado: para corrigir um valor registrado, faça um movimento inverso e registre o correto. Metas sem movimentos podem ser excluídas. Metas com histórico podem ser arquivadas e reativadas; reservas arquivadas continuam no total reservado e permitem resgates, mas exigem reativação antes de novos aportes.

As metas pessoais são privadas. Os dois integrantes do vínculo atual podem editar as metas do casal e registrar contribuições, sem acessar metas pessoais do parceiro. Esses registros são planejamento, sem cálculo de dívidas ou reembolso entre os dois. O modo demonstração inclui metas e contribuições fictícias e mantém as alterações somente na memória do navegador.

## Estimativa de quanto reservar ou investir

Em **Mais → Quanto reservar**, acompanhe uma estimativa pessoal por mês. O cálculo compara dois limites: a sobra das entradas bancárias efetivamente registradas após o consumo e os compromissos, e o caixa bancário conhecido após proteger faturas, caixinhas e o valor que você deseja manter disponível. A estimativa usa o menor limite positivo. O vale-alimentação fica fora da renda, do consumo e do caixa dessa análise. Recebimentos recorrentes ainda previstos são exibidos somente como contexto.

Os orçamentos e as despesas recorrentes são agrupados por categoria e escopo. Para não contar a mesma previsão duas vezes, a provisão usa o maior entre o restante do orçamento e os compromissos sem lançamento vinculado. Confirmar uma recorrência sem vinculá-la ao extrato não prova que ela já esteja no saldo importado. Os compromissos conjuntos entram inicialmente por inteiro como hipótese conservadora; você pode informar a sua parte, sem divisão automática ou acesso aos saldos privados do parceiro.

Parcelas identificadas em arquivos anteriores que ainda faltam importar no mês analisado entram na provisão da mesma categoria. Ao importar a parcela real, essa previsão é substituída pelo consumo registrado. As parcelas dos seis meses seguintes aparecem como referência separada.

A identificação da compra parcelada independe da categoria e do compartilhamento: corrigir uma parcela ou marcá-la para o casal não cria outra compra prevista. Se uma parcela ainda não importada já estiver coberta pelo total conferido da mesma fatura, ela continua no planejamento mensal, mas sua proteção não é descontada outra vez do caixa. Pagamentos vinculados já realizados também contam nessa conferência; ajustes manuais continuam sendo respeitados.

Os pagamentos vinculados na área Faturas abatem a proteção correspondente; um pagamento sem vínculo não identifica sozinho qual fatura foi quitada. Confira os totais e use o ajuste manual se necessário. As reservas virtuais também não apontam uma conta: a proteção inicial considera as metas pessoais e os aportes líquidos próprios nas metas conjuntas, limitados ao saldo dessas metas. Ajuste esse valor se a reserva estiver fora das contas cadastradas. Os aportes próprios líquidos do mês também reduzem a sobra mensal para não sugerir novamente o que já foi destinado a uma meta.

Os ajustes são privados e persistem separadamente por mês: manter disponível, outros gastos previstos e valores manuais de faturas, caixinhas e compromissos conjuntos. Alterá-los simula a estimativa antes de salvar; restaurar o automático remove somente esses ajustes. Nenhuma simulação, salvamento ou restauração cria investimentos, aportes ou lançamentos financeiros.

Meses futuros, ausência de saldo bancário inicial conhecido e lançamentos a revisar impedem uma sugestão positiva. Movimentos posteriores à data analisada não são usados como dinheiro já disponível. Os avisos mostram as hipóteses e as limitações das importações, que não são atualizadas automaticamente pelos bancos. A estimativa não prevê gastos ausentes dos arquivos nem indica produtos financeiros. A orientação geral sobre orçamento e formação de reservas pode ser consultada no [Banco Central](https://www.bcb.gov.br/cidadaniafinanceira/lidando-imprevistos); a fórmula do aplicativo é uma escolha de planejamento explicada na própria tela.

A importação passou a respeitar a saída de dinheiro em devoluções enviadas, em vez de classificá-las como estorno recebido apenas pelo texto. Registros antigos não são alterados automaticamente. Uma devolução Pix enviada antiga identificada como estorno bloqueia a estimativa até revisão. Se um lote antigo foi afetado, confira os tipos no histórico; antes de reimportar o mesmo arquivo, revise/remova o lote afetado, pois a mudança de tipo também muda a identidade de deduplicação.

## Importação e limites dos formatos

CSV e OFX são lidos como dados estruturados. PDF com texto passa por extração no navegador. Imagens e capturas de tela podem passar por OCR no navegador, útil para o histórico do Sólides Benefícios quando não houver exportação. Várias capturas do mesmo período podem ser selecionadas juntas.

O OCR não usa um serviço de reconhecimento na nuvem. O navegador precisa baixar o mecanismo e os arquivos de idioma, o que pode exigir conexão e demorar na primeira leitura. Reconhecimento de texto e identificação de colunas podem errar; confira valores, datas, direção dos movimentos e parcelas na prévia. A confirmação envia os lançamentos normalizados para a API; o fluxo de extração acontece no navegador.

A existência de um formato exportado pela instituição não garante que todos os seus layouts sejam reconhecidos. Sicredi, Mercado Pago, PicPay, Nubank e Sólides precisam ser validados com arquivos reais de cada conta. CSV, OFX, PDF e imagens têm leitura inicial implementada, sujeita a essa validação. CNAB ainda não é suportado.

Os valores importados são em reais. Valores ou saldos explicitamente em outra moeda são recusados com aviso, sem conversão automática. Quando o CSV traz uma coluna em reais inequívoca, ela pode ser usada mesmo que o arquivo também contenha valores estrangeiros. Em colunas separadas de crédito e débito, uma célula preenchida com conteúdo inválido invalida a linha; ela não é tratada silenciosamente como vazia. Sufixos de débito como `42,50D` indicam saída. Datas como `05/11` em descrições bancárias não são inferidas como parcelas, salvo identificação explícita de parcelamento.

No cartão, a multiplicidade das compras é conferida depois do ajuste ao mês de fatura, preservando duas compras legítimas que caiam no mesmo dia de fevereiro. Arquivos parciais sobrepostos sem identificador externo ainda exigem conferência; parcelas que mudam alguns centavos entre meses também podem ser ambíguas. As correções de leitura não reescrevem lotes antigos. Revise um lote afetado antes de reimportá-lo, pois corrigir data, tipo ou parcelas pode alterar seus identificadores.

[public/modelo-importacao.csv](public/modelo-importacao.csv) é um exemplo sintético, sem dados pessoais. Usa as colunas `data,descricao,valor,tipo,categoria`, datas `AAAA-MM-DD`, ponto decimal e valores de saída negativos. Contém Pix, salário, recarga de benefício, parcela e pagamento de fatura. O mesmo conteúdo em [fixtures/sample.csv](fixtures/sample.csv) serve aos testes. Uma importação associa cada arquivo à sua fonte; reimportar o mesmo conteúdo na mesma fonte deve preservar os lançamentos existentes.

## Fontes, saldo e parcelas

Uma fonte representa uma conta, um cartão ou um benefício. Quando o arquivo não traz um saldo utilizável, informe uma vez o saldo de referência da fonte e sua data. Esse valor representa o saldo antes dos movimentos da data informada; o cálculo acrescenta os movimentos a partir dessa data, inclusive, até o fim do mês consultado. Um saldo de fechamento extraído do arquivo é convertido para uma referência no dia seguinte. Se a referência coincide com o primeiro dia do mês seguinte, ela já informa o fechamento do mês consultado, sem somar novamente os movimentos anteriores. Antes do ponto conhecido o saldo fica indisponível; sem saldo inicial conhecido, o resultado com os movimentos disponíveis é indicado como incompleto ou estimado.

O saldo consolidado soma contas bancárias e benefícios. Cartões de crédito ficam fora desse saldo. Entradas, estornos e transferências recebidas aumentam o saldo da fonte; despesas, transferências enviadas e pagamentos de fatura o reduzem. Transferências e pagamentos de fatura não são novas receitas ou despesas na análise de consumo. Por exemplo, a compra de R$ 200 no cartão é uma despesa; quando a fatura é paga pela conta, o pagamento reduz o saldo bancário sem contar R$ 200 de despesa novamente.

Uma compra de R$ 600 em três parcelas aparece como R$ 200 em cada mês da fatura. O detalhe guarda a parcela atual e o total. A previsão das próximas parcelas é calculada a partir dos lançamentos importados e evita contar outra vez uma parcela real já importada. Não é uma nova despesa confirmada.

## Autenticação, privacidade e casal

O Clara usa login Google com Auth.js e aceita apenas o email do titular (`CLARA_OWNER_EMAIL`) e um segundo email opcional (`CLARA_GUEST_EMAIL`). Sem titular configurado, ninguém entra. Não há cadastro público. A segunda vaga permanece fechada enquanto estiver vazia.

A página inicial e todas as APIs financeiras verificam a sessão e a autorização no servidor. Emails precisam estar verificados pelo Google. A propriedade dos dados usa o identificador estável da conta Google; cabeçalhos do antigo hosting Sites não representam autenticação nesta versão. Ao retirar um email e republicar, as sessões anteriores dessa conta também perdem autorização na nova versão.

O vínculo do casal usa um código compartilhado por você e só reúne os lançamentos marcados manualmente. O código não libera uma terceira pessoa no sistema. Os dados pessoais continuam privados.

## Deploy na Vercel

O roteiro completo está em [DEPLOY.md](DEPLOY.md), com as configurações de Vercel, Google OAuth, banco Turso e liberação da segunda conta. A lista das variáveis está em [.env.example](.env.example). Os segredos reais ficam na Vercel ou no arquivo local ignorado `.env.local`.

O servidor agora usa Next.js nativo e banco Turso/libSQL. Os helpers e metadados antigos de Sites/Cloudflare foram preservados como referência, mas não são o caminho de publicação atual. Dados do banco anterior não são transferidos automaticamente: uma eventual migração precisa preservar o vínculo dos titulares ao trocar a identidade ChatGPT por Google.

## Desenvolvimento e verificação

Requer Node.js 24.x. Instale as dependências e configure `.env.local` a partir de `.env.example`. Para um banco local isolado, use `TURSO_DATABASE_URL=file:data/clara.db` e token vazio.

```powershell
npm ci
npm run db:migrate
npm run dev
```

O aplicativo abre em `http://localhost:5173`. O login local usa Google OAuth real, com o callback local cadastrado. Não há login fictício servido pelo aplicativo. O desenvolvimento e o build usam Webpack.

```powershell
npm run typecheck
npm test
npm run build
npm run test:access
```

`npm test` valida cálculos, importações, isolamento dos dados, autorização das duas contas e adaptação do SQLite para libSQL. `test:access` inicia o build de produção com banco temporário e sessões sintéticas assinadas apenas pelo processo de teste; verifica bloqueio anônimo, cabeçalhos forjados, terceira conta, cookies adulterados, isolamento entre contas e origem das mutações. Não substitui a validação do fluxo OAuth com contas Google reais.

`npm run db:generate` gera migrações a partir do schema. `npm run db:migrate` aplica somente migrações pendentes, fora das requisições. `npm run deploy:check` verifica as variáveis de produção sem mostrar segredos. Na Vercel, `build:vercel` executa essa validação e as migrações antes do build de produção; uma falha impede a publicação. As credenciais permanecem no ambiente da Vercel.

Os testes antigos de navegador em `tests/e2e` ainda dependem do login fictício do ambiente Sites e não são validação do deploy Vercel. Safari em iPhone físico e login OAuth com as duas contas reais precisam de validação após a configuração dos provedores.
