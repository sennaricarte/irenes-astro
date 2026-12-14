# Irenes

Portal editorial de beleza, casa e decoração — [irenes.com.br](https://irenes.com.br/).
Site estático em Astro, publicado na Vercel. Sem empresa local, sem formulário e
sem newsletter: a conversão do portal é leitura, compartilhamento e clique em
link comercial sinalizado.

## Stack

- [Astro](https://astro.build) 7 (saída estática, JS público quase zero)
- Tailwind CSS 4, Pagefind (busca interna gerada no build)
- Conteúdo em Markdown (`src/content/posts/`, `src/content/paginas/`),
  categorias e tags em `src/content/categorias.json` / `tags.json`
- `middleware.ts` (edge): 410 para padrões do WordPress legado e redirect
  sem query para `?categoria=<slug>`
- Redirects legados em `vercel.json`

## Comandos

| Comando | Ação |
| :-- | :-- |
| `pnpm install` | Instala dependências |
| `pnpm dev` | Servidor local em `localhost:4321` |
| `pnpm build` | Build de produção em `./dist/` (com as travas abaixo) |
| `pnpm preview` | Pré-visualiza o build local |
| `pnpm check:links` | Confere links internos do `dist/` (rode após o build) |

## Travas de build

O `pnpm build` falha se algo sair do padrão — é a rede de qualidade do projeto,
reforçada pelo CI (`.github/workflows/ci.yml`: install + build + links internos
em todo PR e push na `main`).

- **prebuild**: home fora de noindex; todo link externo de post classificado em
  `src/data/outbound-rel.json`; posts novos válidos (categoria/tag existentes,
  `description` ≤ 160, capa no disco, data não futura); redirects consistentes;
  imagens OG geradas.
- **postbuild**: datas frescas coerentes e índice do Pagefind.

## Publicar um post

Passo a passo completo em [`PUBLICAR.md`](PUBLICAR.md). Resumo: Markdown em
`src/content/posts/<slug>.md`, capa com `heroAlt` descritivo (nunca igual ao
título), links externos mapeados antes do build e `pnpm build` verde.

## Rotina editorial recomendada

> Rotina sugerida para manter o portal vivo e confiável — ajuste a cadência à
> disponibilidade real; o importante é a regularidade e as revisões datadas.

- **Cadência**: 1 post novo ou 1 revisão substantiva por semana, priorizando
  temas com demanda comprovada no Search Console (casa/desentupimento, beleza,
  decoração) e os clusters que já têm páginas fortes.
- **`updatedDate`/`lastmod` só com mudança substantiva**: corrigir preço,
  método, segurança ou estrutura. Trocar uma vírgula não é atualização — data
  falsa ensina o Google a ignorar o sinal.
- **Preços com fonte e data**: todo preço publicado cita a fonte e a data de
  consulta no texto. Revisão trimestral dos posts de preço (começando pelo
  montador de móveis): reconsultar as fontes, atualizar valores e a data, ou
  remover o que não der para confirmar.
- **Checklist de post novo**:
  - [ ] `title`/`description` dentro das travas, sem superlativo ("infalível",
        "definitivo") e fiéis ao conteúdo;
  - [ ] link comercial? Cadastrar em `src/data/outbound-rel.json` como
        `sponsored` (o aviso de transparência aparece sozinho no topo);
  - [ ] seção visível "Perguntas Frequentes" com perguntas reais (gera o
        FAQPage automaticamente);
  - [ ] `heroAlt` descritivo da imagem, diferente do título;
  - [ ] links internos contextuais para o cluster do tema (só páginas
        indexáveis), diferenciando intenções vizinhas;
  - [ ] claims de saúde/segurança qualificados e, quando possível, com fonte;
  - [ ] `pnpm build` verde antes do commit.
- **Decisões em aberto** (não mexer sem decidir): os 7 pilares vazios
  (`/pilar/*`, hoje noindex e fora da navegação — preencher ou despublicar) e a
  tag `orcamento` (noindex e fora do sitemap — manter ou enriquecer para
  reindexar).

## Medição e consentimento (GTM/GA4)

A medição é **inativa por padrão**: sem um ID válido de container, o site não exibe banner, não carrega o Google Tag Manager e não cria cookies de medição.

Para ativar:

1. Crie (ou use) um container do Google Tag Manager para o irenes.com.br e uma propriedade do Google Analytics 4.
2. Na Vercel, defina a variável de ambiente `PUBLIC_GTM_ID` com o ID do container (formato `GTM-XXXXXXX`) e faça um novo deploy. Valores vazios ou placeholders são rejeitados pelo código (`src/lib/measurement.ts`).
3. No GTM, crie a tag do GA4 e os acionadores (triggers) de evento personalizado para:
   - `click_outbound` — clique em link externo; variáveis `link_url`, `link_domain` e `rel_type` (`sponsored`, `nofollow` ou `editorial`, a partir de `src/data/outbound-rel.json`);
   - `click_share` — clique em compartilhar; variável `network`;
   - `click_email` — clique em link `mailto:`.
4. Publique o container no GTM.

Comportamento com a medição ativa: banner de consentimento LGPD, Consent Mode v2 com padrões negados, GTM carregado somente após o aceite, eventos somente com consentimento, recusa/revogação apaga cookies `_ga*`/`_gid`/`_gat*` e interrompe os eventos. O rodapé ganha o link "Privacidade e cookies" para rever ou revogar a escolha.

## Links comerciais (disclosure)

Links externos dos artigos são classificados em `src/data/outbound-rel.json` (`""` = editorial, `sponsored`, `nofollow` ou `sponsored nofollow`). Link externo novo sem entrada no mapa quebra o build. Artigos com pelo menos um link `sponsored` exibem automaticamente o aviso de transparência no topo do texto.
