# Padrao visual das telas pos-login

Referencia para criar ou alterar catalogo, detalhes de servico, agendamento,
perfil, agendas de cliente e administrativa, dashboard e formularios de servicos,
nas personas cliente e administrativa.

Os tokens ficam em [index.css](../src/app/styles/index.css). Use-os nos CSS
Modules da tela; nao copie seus valores para criar variacoes locais.
Home, login e cadastro mantem sua composicao propria. Header, footer, navegacao,
controles e textos de dados nao devem receber a escala de titulo de pagina.

Em `/admin/dashboard`, reutilize o cabecalho e o rodape compartilhados do
catalogo administrativo, com os links de gestao e conta; nao crie versoes locais.

## Hierarquia tipografica

| Papel | Token / estilo | Tamanho | Peso | Entrelinha | Cor |
| --- | --- | --- | --- | --- | --- |
| Titulo principal da pagina (`h1`) | `--font-page-title`, Prata | `clamp(34px, 3.6vw, 48px)` | 400 | 1.25 | `--color-text-primary` |
| Subtitulo descritivo da pagina (`p`) | `--font-page-subtitle`, Roboto | 14px ate 767px; 16px desde 768px | 400 | 1.6 | `--color-text-secondary` |
| Etiqueta acima do titulo / categoria em detalhes | `--font-eyebrow`, Roboto | 12px | 700 | 1.4 | `--color-action-primary` |
| Titulo de secao editorial (`h2`) | `--font-section-title`, Prata | `clamp(24px, 2.3vw, 30px)` | 400 | 1.3 | `--color-text-primary` |

- Titulos de pagina usam `--letter-spacing-page-title` (`-0.035em`).
- Etiquetas usam `--letter-spacing-eyebrow` (`0.16em`) e
  `text-transform: uppercase`; nao transforme o texto salvo na API.
- A escala de titulo e fluida, nao uma troca abrupta entre 34px e 48px.
  Por exemplo: 34px em 360px e 768px; 48px em 1440px.
- Use um `h1` por pagina. Preserve a hierarquia semantica de `h2` e `h3`;
  subtitulo descritivo e um paragrafo, nao um novo nivel de titulo.
- Nao use a cor de acao para o titulo principal nem a cor principal para a
  descricao de apoio. Etiqueta e subtitulo sao papeis diferentes.
- Nos detalhes de servico, mantenha 12px entre titulo e descricao no celular
  e 14px desde 768px, seguindo o espacamento do catalogo.

### Titulos compactos e dados

Nem todo `h2` e titulo editorial. Preserve os papeis abaixo, sem aplicar o
tamanho de `h1` ou ampliar componentes ja dimensionados:

- Cards do catalogo: Prata, 20px, peso 400, entrelinha 1.25, texto principal.
- Precos dos cards: Roboto, 20px no celular e 22px desde 768px, peso 700,
  entrelinha 1.4. Mantenha 12px apos a descricao, sem altura minima no
  paragrafo e sem empurrar o preco para o rodape do card.
- Preco nos detalhes do servico: Roboto, 28px no celular e 40px desde
  768px, peso 700, entrelinha 1.4, tanto para clientes quanto para administradores.
  Exiba o preco apenas no painel de valor, sem repeti-lo abaixo da descricao.
- Duracoes nos detalhes do servico: badges com texto como `60 min`, Roboto
  14px/500, entrelinha 1.4, fundo `--color-surface`, texto
  `--color-action-primary` e borda `--color-border`. Nao repita duracoes iguais
  nem exiba a antiga modalidade `optionType`.
- Nome do servico selecionado no agendamento: Prata, 24px, peso 400,
  entrelinha 1.35, texto principal.
- Resumo do agendamento: Roboto, data em 16px/700, dia da semana em 12px/500
  e horario em 22px/700. A etiqueta ocupa uma linha acima dos dados; abaixo,
  data e dia ficam a esquerda e horario a direita, inclusive no desktop.
  Preserve padding de 20px, gap de 12px entre etiqueta e dados e de 4px
  entre data e dia. A data compacta usa dia, mes abreviado e ano em pt-BR,
  sem conectivos ou ponto (exemplo: `20 out 2026`).
- Nome da conta no perfil: Roboto, peso 700, 21px no celular e 24px desde
  768px, entrelinha 1.3.
- Titulos utilitarios do dashboard: Roboto, 16px, peso 500.
- Titulo de estado vazio nas tabelas do perfil: Roboto, 18px, peso 700,
  entrelinha 1.4.
- Legendas e metadados densos podem usar 10px a 13px. Nao reutilize essa
  escala para o subtitulo principal da pagina.
- Precos, indicadores, calendario, botoes e campos mantem suas escalas
  funcionais; nao sao subtitulos.

## Carrosseis de servicos

- Catalogo publico, catalogo administrativo e Meus servicos usam `Carousel`,
  reutilizando `ServiceCard`, sem rotacao automatica e sem alterar os links.
- A home usa os mesmos componentes nos cinco primeiros servicos ativos da API,
  sem estilos locais
  para o card. Preserve o painel de marketing e o acesso ao catalogo completo;
  titulos dos cards usam `h3`, abaixo do `h2` da secao. O carrossel tem largura
  maxima de 1312px e mostra um card por vez no celular. Desde 1440px, sua
  largura maxima passa a 1640px, com cinco cards lado a lado.
- Na home, alinhe o cabecalho e o acesso ao catalogo a mesma largura maxima
  do carrossel. No celular, o bloco de texto e botao deve ter altura natural,
  sem herdar a base flexivel usada para sua largura no desktop.
- Limite o painel de servicos da home a 1376px, acomodando o carrossel de
  1312px e seu padding lateral, sem grandes sobras de fundo nas laterais.
  Desde 1440px, amplie o painel para ate 1704px, mantendo o mesmo padding.
- As tres telas seguem o container de Meus servicos: largura maxima de
  1312px, padding lateral de 22px no celular e 36px desde 768px.
  Titulos, filtros e espacamento acima do carrossel seguem a mesma referencia.
- Exiba um card no celular, tres desde 768px e quatro desde 1024px,
  em uma unica linha com deslize horizontal e encaixe por card.
- Imagens usam proporcao 1.35 no celular e .95 desde 768px. O preco vem
  logo apos a descricao; apenas a acao permanece alinhada ao rodape.
- Preserve as setas circulares de 44px, o indicador de itens visiveis,
  tokens dos dois temas e foco visivel. O carrossel focado aceita
  esquerda/direita e Home/End; os links continuam acessiveis por Tab.
- A busca volta ao inicio do carrossel. As setas ficam desabilitadas nos
  limites; nenhum controle deve gerar rolagem horizontal na pagina inteira.

## Acoes de agenda e perfil

- "Gerenciar servicos" na agenda administrativa usa `ButtonAction`, com
  fundo e hover primarios, texto de contraste, formato pill e Roboto 14px.
- Nos perfis, "Ver minha agenda" fica na linha do titulo "Proximos agendamentos",
  alinhado a direita. Para clientes, vem depois de "Agendar", no mesmo grupo.
  Em telas pequenas, o grupo passa para baixo do titulo, mantendo essa ordem.
- O perfil vazio preserva os botoes nesse cabecalho, sem duplicar "Agendar"
  dentro do estado vazio.
- As tabelas de proximos agendamentos e historico usam o componente compartilhado
  `Pagination`, com 5 registros por pagina e opcoes de 10, 25 e 100.
  Cada tabela controla sua pagina e quantidade independentemente, inclusive
  nos perfis. Alterar a quantidade retorna a primeira pagina; o contador do
  titulo continua mostrando o total de registros.
- A paginacao fica abaixo dos dados: resumo "Mostrando X a Y de Z resultados"
  e seletor de quantidade a esquerda; primeira/anterior, ate tres paginas
  numeradas e proxima/ultima a direita. A janela acompanha a pagina atual,
  destacada com as cores de acao e contraste do tema. No celular, os grupos
  quebram em linhas sem esconder controles. Preserve nomes acessiveis nas
  setas, `aria-current`, foco visivel, limites desabilitados,
  Roboto 14px, tokens dos dois temas e controles de no minimo 44px de altura.
  Tabelas vazias ou indisponiveis nao exibem paginacao.

## Cores e temas

| Papel | Token | Tema claro | Tema escuro |
| --- | --- | --- | --- |
| Titulos e texto principal | `--color-text-primary` | `#141414` | `#fdfdf5` |
| Subtitulos e apoio | `--color-text-secondary` | `#67665f` | `#c1bdc3` |
| Etiquetas e acoes | `--color-action-primary` | `#7d0bb6` | `#fcd74d` |

Os valores acima documentam os temas existentes, nao autorizam cores literais
nos componentes. Mensagens de erro usam `--color-danger`; estados desabilitados,
selecao e foco preservam seus tokens e comportamento.
Nao use opacidade para simular texto secundario: use o token correspondente.
Nos modais, acoes destrutivas como "Desativar conta" usam fundo
`--color-danger` e texto `--color-text-on-danger` desde o estado normal,
nao apenas no hover. O hover preserva o vermelho, seguindo a confirmacao
de desativacao de servicos.

## Como aplicar

```css
.title {
  color: var(--color-text-primary);
  font: var(--font-page-title);
  letter-spacing: var(--letter-spacing-page-title);
}

.description {
  color: var(--color-text-secondary);
  font: var(--font-page-subtitle);
}

.eyebrow {
  color: var(--color-action-primary);
  font: var(--font-eyebrow);
  letter-spacing: var(--letter-spacing-eyebrow);
  text-transform: uppercase;
}

.sectionTitle {
  color: var(--color-text-primary);
  font: var(--font-section-title);
}
```

O shorthand `font` inclui familia, peso, tamanho e entrelinha. Nao adicione
overrides de `font-size` nos breakpoints: ajuste o token compartilhado quando
uma mudanca de padrao for realmente necessaria.

CSS Modules nao isolam seletores de tag. Prefira `.title` ou `.header h1`;
nunca declare `h1 { ... }` solto em uma feature. O mesmo vale para tabelas e
outros elementos: limite os seletores ao container local.

## Espacamento e limites

- Mantenha `--page-content-padding-block`: 24px acima e abaixo do conteudo no
  celular; 32px desde 768px, conforme `/servicos`.
- Preserve larguras, margens laterais, grids e dimensoes dos componentes.
- Espacamento entre etiqueta, titulo e descricao pertence ao layout local.
  Nao use margem global de `h1` para organizar uma pagina.
- Nao altere header/footer compartilhados para compensar tipografia do conteudo.

## Checklist para futuras alteracoes

- Conferir o mesmo papel visual entre rotas de cliente e de administracao.
- Medir fontes, pesos, entrelinhas, espacamento de letras e cores computadas.
- Verificar 360px, 767px, 768px, 1024px e desktop de 1440px.
- Conferir temas claro e escuro, titulos longos e ausencia de overflow.
- Verificar estados de carregamento, vazio e erro quando presentes.
- Garantir que o CSS da feature nao modifica outras paginas ou o chrome global.
- Executar build, lint e os testes existentes pertinentes.
