# Frontend

Aplicação React com Vite preparada para desenvolvimento seguindo a arquitetura
Feature-Sliced Design.

## Estrutura

```text
src/
├── app/       # Inicialização e composição global
├── pages/     # Páginas
├── widgets/   # Blocos compostos de interface
├── features/  # Interações e comportamentos
├── entities/  # Domínios e modelos
└── shared/    # Recursos reutilizáveis
```

As camadas podem ser preenchidas conforme as funcionalidades forem desenvolvidas.

## Padrão visual

Consulte o [padrão visual das telas pós-login](docs/padrao-visual.md) antes de
alterar títulos, subtítulos, cores ou espaçamento. O documento define os tokens
compartilhados, as exceções e o checklist de verificação.

## Catálogos de serviços

Os catálogos público e administrativo e a página Meus serviços reutilizam
um carrossel horizontal de cards, sem rotação automática. Ele exibe um
card no celular, três desde 768px e quatro desde 1024px, com navegação por
setas, deslize e teclado. Com o carrossel focado, as setas esquerda/direita
navegam e Home/End levam ao início/fim. A busca retorna ao primeiro resultado;
os links preservam a persona e os estados de carregamento, erro e vazio.
As três telas seguem o container de Meus serviços: até 1312px, com margens
laterais de 22px no celular e 36px desde 768px. Os preços dos cards usam
Roboto 700, 20px no celular e 22px desde 768px, a 12px da descrição.
Na home, os cinco primeiros serviços ativos da API usam `ServiceCard` e
`Carousel`, com os mesmos preços e espaçamentos e um card por vez no celular.
Desde 1440px, os cinco aparecem lado a lado, em um painel de até 1704px.
O painel de marketing e o link para o catálogo completo são preservados,
assim como os títulos de cards em `h3` abaixo do título `h2` da seção.

## Página Meus serviços

A página `/admin/meus-servicos` carrega os serviços de `GET /services/admin` na API.
Ela reutiliza os controles do catálogo: opção “Todos” e busca local por nome
ou descrição, sem diferenciar maiúsculas e minúsculas. As categorias ainda
não são fornecidas pela API.
Configure `VITE_API_BASE_URL` no arquivo `.env` (veja `.env.example`) com a URL
base do backend, por exemplo `http://localhost:8080`. A resposta precisa ser uma
lista com `idNailService`, `serviceName`, `serviceDescription`, `options`
(com `price` e `durationMinutes`) e `photoUrl`.

Os formulários usam `POST /services` e `PUT /services/{id}` com
`multipart/form-data` (campo `service` contendo JSON e imagem opcional `foto`).
O frontend não envia `options[].optionType` na criação nem na edição. A API de
destino deve aceitar essa ausência; o contrato do backend consultado anteriormente
ainda marcava o campo como obrigatório.
A edição carrega `GET /services/{id}`; a desativação usa
`PATCH /services/{id}/deactivate`.
A duração continua obrigatória conforme a validação da API.
O formulário compartilhado de criação e edição não exibe categoria, pois esse
campo não faz parte do contrato de serviços verificado.
As telas administrativas usam o prefixo `/admin`: `/admin`,
`/admin/agenda`, `/admin/servicos`, `/admin/perfil`,
`/admin/meus-servicos`, `/admin/meus-servicos/adicionar` e
`/admin/meus-servicos/editar?id={id}`. As rotas sem esse prefixo são
reservadas às personas públicas e clientes.

## Comandos

```bash
npm run dev
npm run build
npm run lint
```

## Integração provisória de agendamentos

O frontend permite consultar, criar, remarcar e cancelar agendamentos usando um
contrato provisório, ainda não confirmado para o backend definitivo. As chamadas
usam `VITE_API_BASE_URL`; o caminho dos agendamentos pode ser ajustado por
`VITE_API_APPOINTMENTS_PATH`, cujo padrão é `/appointments`.

A tela de agendamento apresenta o calendário de segunda a sábado, conforme a
regra atual do mock, e consulta os horários na API após a escolha da data.
Antes de confirmar, exibe um resumo da data e do horário selecionados.
“Alterar data” limpa essa seleção, sem criar ou cancelar uma reserva.

Os perfis `/perfil` e `/admin/perfil` exibem somente próximos agendamentos
(`view=upcoming`), com o botão “Ver minha agenda” para a listagem completa.
O perfil administrativo reutiliza o visual e o gerenciamento de conta do cliente.

A rota `/agenda`, disponível na navegação de clientes autenticados, lista os
próximos agendamentos e o histórico de concluídos e cancelados. As consultas
enviam `view=upcoming` ou `view=history`, sempre com o `userId` da sessão.
Cancelamento e remarcação continuam disponíveis nos próximos agendamentos,
tanto no perfil quanto na agenda. Após uma reserva, “Ver minha agenda” aponta
para essa rota.

A rota `/admin/agenda` (também acessível por `/admin`) lista próximos
agendamentos e histórico de todos os clientes, sem o filtro `userId`.
O perfil administrativo consulta apenas os próximos, também sem esse filtro.
As tabelas administrativas identificam o cliente por `clientName` ou, na
ausência do nome, por `userId`. No histórico da agenda administrativa,
atendimentos iniciados e ainda abertos podem ser concluídos com um valor final
obrigatório, incluindo zero para cortesias.
As agendas usam o cabeçalho e o rodapé compartilhados da respectiva persona.

As duas tabelas usam paginação local independente, com 5 registros por página
por padrão e opções de 10, 25 e 100. A mesma paginação se aplica aos próximos
agendamentos dos perfis. Mudar a quantidade volta à primeira página, sem alterar
a outra tabela; os contadores dos títulos indicam o total. As consultas continuam
carregando a lista completa, sem novos parâmetros no contrato da API.

No mock local, os nomes são associados aos cadastros na consulta. O backend
definitivo deverá autorizar a consulta global apenas para administradores;
a verificação de persona no frontend não substitui essa autorização.

## Financeiro

A rota administrativa `/admin/financeiro` consulta `GET /finance/summary` e
`GET /finance/revenues` com os parâmetros `month` e `year`. O mês atual é
selecionado inicialmente e o histórico considera a data de conclusão. A
conclusão na agenda envia `PATCH /appointments/{id}/status` com
`status: "COMPLETED"` e `finalValue`; o backend deve registrar a receita na
mesma transação. Não há lançamento, edição ou exclusão manual de receitas.
O caminho `/finance` pode ser ajustado por `VITE_API_FINANCE_PATH`.

Essas operações e a consulta global de agendamentos enviam `X-User-Id` da
sessão conforme o contrato atual do backend. Esse identificador não é uma
credencial de autenticação: a restrição de acesso precisa ser reforçada no
backend com autenticação verificável antes do uso operacional.

### Teste local com JSON Server

O mock local implementa as rotas necessárias para login, dashboard, agenda,
financeiro e conclusão administrativa, sem conectar ao banco nem ao servidor
real. Em um terminal, execute
`npm run mock:api`; em outro, `npm run dev`. A URL padrão da API é
`http://localhost:8080` (ajustável com `MOCK_API_HOST` e `MOCK_API_PORT`).

Entre com a conta sintética `admin.financeiro@local.test` /
`Financeiro123!`. Para validar bloqueio de acesso, também existe
`cliente.financeiro@local.test` / `Cliente123!`. Os dados iniciais trazem três
receitas em dezembro de 2026 (total ilustrativo de R$ 450,00), atendimentos
concluídos, cancelados e disponíveis para conclusão. Concluir um atendimento
atualiza seu status e adiciona sua receita no arquivo local ignorado
`mock-finance.local.json`.

Para restaurar os dados de demonstração, pare o servidor e execute
`npm run mock:reset`; depois inicie o mock novamente. O seed e as credenciais
são exclusivamente locais e fictícios: não os use em produção. O mock não
substitui a autenticação e autorização do backend.
