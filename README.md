# Astro Starter Kit: Minimal

```sh
pnpm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `pnpm install`             | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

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
