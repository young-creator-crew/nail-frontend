# nicole nails — Frontend

Aplicação React com Vite desenvolvida seguindo a arquitetura **Feature-Sliced Design (FSD)**.

## Estrutura

```text
.
├── public/                 # Favicon minimalista (SVG, ICO e Apple Touch Icon)
├── src/
│   ├── app/                # Inicialização, rotas e estilos globais
│   ├── pages/              # Páginas da aplicação (Home, Serviços, Agenda, Perfil, Admin)
│   ├── widgets/            # Blocos compostos de interface (Headers, Footers, Sidebar)
│   ├── features/           # Interações e fluxos (Auth, Agendamento, Gestão de Serviços, Dashboard)
│   ├── entities/           # Domínios, APIs e modelos
│   └── shared/             # Utilitários, componentes base, sessão e rolagem suave
├── e2e/                    # Testes automatizados E2E com Playwright
│   ├── fixtures/           # Massa de dados e fixture de gravação de evidências
│   ├── evidencias/         # Vídeos (.webm) gerados a cada execução
│   └── report/             # Relatório HTML do Playwright
├── index.html              # Documento base com título "nicole nails" e favicons
└── playwright.config.js    # Configuração da suíte E2E
```

## Scripts disponíveis

```bash
npm install          # Instala as dependências do projeto
npm run dev          # Inicia o servidor de desenvolvimento (http://localhost:5173)
npm run build        # Gera o build de produção em dist/
npm run preview      # Visualiza localmente o build de produção
npm run lint         # Executa a análise estática com oxlint
```

## Navegação e Identidade Visual

- **Identidade na aba do navegador:** título `nicole nails` e favicon minimalista (`public/favicon.svg`, `public/favicon.ico` e `public/apple-touch-icon.png`) configurados em `index.html`.
- **Rolagem suave na landing page:** cliques nos tópicos da navbar (`Serviços`, `Inspirações`, `Como funciona`, `Dúvidas`) e em links âncora utilizam animação suave em `src/shared/lib/smoothScroll.js` (`requestAnimationFrame` com curva `easeInOutCubic` e suporte a `scroll-margin-top`), funcionando mesmo quando as animações do sistema operacional estão desativadas.
- **Fluxos da landing page e catálogo:**
  - Botão **Voltar ao início** adicionado ao topo da página pública de catálogo (`/servicos`).
  - CTAs **Seu próximo momento** e **Encontre seu estilo** (na seção *Salve suas inspirações.*) direcionando para `/entrar`, com correção de empilhamento (`z-index`) sobre a galeria.

## Testes E2E (Playwright)

Os testes ponta a ponta utilizam `@playwright/test` e geram automaticamente um vídeo `.webm` de evidência para cada cenário em `e2e/evidencias/`, além do relatório HTML em `e2e/report/`.

### Pré-requisitos

1. Frontend rodando em `http://localhost:5173` (`npm run dev`).
2. Backend (`nail-api`) rodando em `http://localhost:8080` com a massa de dados carregada.
3. Navegador Chromium do Playwright instalado (primeira execução):

```bash
npx playwright install chromium
```

### Comandos E2E

```bash
npm run test:e2e         # Executa todos os cenários em modo headless e gera os vídeos
npm run test:e2e:headed  # Executa com o navegador visível
npm run test:e2e:report  # Abre o relatório HTML com os vídeos anexados
```

### Cenários cobertos

1. `e2e/01-login-cliente.spec.js` — Login de cliente com redirecionamento para `/perfil`.
2. `e2e/02-login-admin.spec.js` — Login administrativo com redirecionamento para `/admin/dashboard`.
3. `e2e/03-cadastro-usuario.spec.js` — Cadastro de novo usuário válido com login automático em `/perfil`.
4. `e2e/04-agendamento-cliente.spec.js` — Agendamento de serviço por cliente e validação em **Minha agenda** (`/agenda`).
5. `e2e/05-criacao-servico.spec.js` — Criação de novo serviço pelo admin e exibição na aba **Catálogo** (`/admin/servicos`).

As credenciais base e geradores de massa de dados ficam centralizados em `e2e/fixtures/test-data.js`.
