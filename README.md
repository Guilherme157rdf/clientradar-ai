# ClientRadar AI

App estático, local e sem build. Descobre negócios reais em **OpenStreetMap/Overpass**, calcula score explicável, salva leads/CRM em **IndexedDB**, organiza pipeline e prepara mensagens individuais. Idioma pt-BR. Custo zero; sem conta, login, servidor, sincronização, telemetria, API paga ou invenção de dados.

**URL pública:** https://Guilherme157rdf.github.io/clientradar-ai/
**Repositório:** https://github.com/Guilherme157rdf/clientradar-ai

## Funciona

- País/estado/cidade + categorias OSM + palavras-chave → Nominatim → uma query Overpass por busca.
- Normalização, proveniência, campos ausentes honestos, dedup por `source + sourceId`, reexecução sem duplicatas, cache local 7 dias, cancelamento, progresso e histórico.
- Score 0–100: site não informado na fonte +30 (oportunidade a investigar, **não** inexistência), telefone +20, e-mail +10, endereço completo +15, categoria +15, coleta recente +10; breakdown + confidence. Heurística, não previsão de conversão.
- CRM: salvar individual/lote, editar (manual = não verificado), excluir, favorito, notas, tags, interações, pipeline 8 estados + `statusHistory`, `lastContactAt`, filtros, ordenação, paginação 50, busca local.
- Abordagem: 3 templates × 2 tons (formal/direto); variáveis somente nome/categoria/cidade; lint epistêmico; copiar; registro de uso; proposta com placeholders; `tel:`/`mailto:`/WhatsApp/`wa.me` individuais iniciados por você. **Sem envio automático ou em massa.** A única frase de ausência permitida é “não encontrei um site nas fontes públicas que consultei”, e só quando `website.status = website_not_found_in_source`.
- Dashboard real; CSV RFC4180 + BOM + formula-injection mitigation; JSON backup; import validado (`schemaVersion`, stores, tipos, allowlist, bloqueio `__proto__`/`constructor`/`prototype`); `skip`/`overwrite`/`merge`; limpar cache, persistência opcional, apagar tudo com dupla confirmação + exportar antes.
- Tema claro/escuro/auto; sidebar/drawer; mobile; teclado; foco; `aria-live`; estados vazio/carregando/erro. Sem mapa/PWA.

## Limitações reais

- OSM cobertura é parcial; ausência na fonte não prova inexistência. Telefone, e-mail, site, endereço e categoria só aparecem quando informados pela fonte; nada é inferido ou corrigido por suposição. Telefone BR é normalizado conservadoramente; inválido permanece `invalid`, valor bruto preservado.
- Site `website_unverified`/`website_found` = informado/sintaticamente verificado, **não** site acessível. Sem sondagem HTTP, robots.txt, verificação de conteúdo, `website_accessible`/`website_unavailable`, módulo Actions, tiling ou monitoramento 24/7. Site HTTP em página HTTPS não é verificado.
- Dados ficam no navegador; limpeza de dados do site, cota/eviction, Safari (~7 dias sem interação) ou troca de dispositivo podem removê-los. Não há backup automático. Exporte. `storage.persist()` depende do navegador.
- Sem background quando aba fecha; pesquisa progride só com app aberto. Sem checkpoint/resume complexo; cancelado mantém parciais; cache + reexecução são o caminho. Offline pausa/falha com honestidade. Sem ICS/lembretes externos (stores de lembrete reservados, UI não promete).
- Grátis não significa ilimitado. Nominatim ≤1 req/s + cache + só submit + identificação por Referer; Overpass serial + ≥2 s + retry 429/504 uma vez + backoff/Retry-After + timeout 60 s + output 500 + área menor; não há contorno de cota. Nominatim autocomplete e Google Maps scraping proibidos.
- Fetch usa `cache: 'no-store'`; cache explícito só em IndexedDB. Conteúdo dinâmico sempre texto; externos `rel="noopener noreferrer"`. CSP `<meta>` não pode impor `frame-ancestors`; host deve adicionar headers. Sem segredos.
- Consultas de área/categoria são enviadas a Nominatim/Overpass sob suas políticas. Não envie dados pessoais/confidenciais. Dados podem incluir MEIs. Você responde por LGPD, finalidade, contato comercial e regras; conformidade não é afirmada.

## Rodar local

```sh
python3 -m http.server 8000
# ou: npx serve .
# abrir http://localhost:8000/#/dashboard
```

Para testar sob `/clientradar-ai/`:

```sh
mkdir clientradar-ai-root && cp -R . clientradar-ai-root/clientradar-ai
python3 -m http.server 8000 --directory clientradar-ai-root
# abrir http://localhost:8000/clientradar-ai/#/dashboard
```

Testes (Node só em desenvolvimento/CI; nada em produção):

```sh
npm test
# node --test tests/*.test.mjs
```

Fixtures sintéticas existem somente nos testes. Tentativa de pesquisa real em Corumbá/MS restaurantes neste ambiente não pôde ser concluída quando Overpass respondeu HTTP 502/tempo esgotado; não há resultados reais alegados. Fluxo completo testado com fixtures explicitamente marcados + testes unitários/integração + smoke Chromium; testes de 504/429, cancelamento e renderização XSS inertes: unitários/Chromium conforme `npm test` e smoke.

## Publicação no GitHub Pages

Repositório público `clientradar-ai`, branch `main`. `.github/workflows/deploy.yml` usa `actions/configure-pages` `enablement: true`, `actions/upload-pages-artifact`, `actions/deploy-pages`; permissões `pages: write`, `id-token: write`; environment `github-pages`. Sem etapa de build. Push na `main`. Todos os caminhos são `./`; rotas são `#/...`. Pages já ativo; 404 amigável em `404.html`.

```sh
git init -b main
git remote add origin https://github.com/Guilherme157rdf/clientradar-ai.git
git add . && git commit -m "feat: ClientRadar AI"
git push -u origin main
```

Atualizar vendor/extrações não há; só revalidar políticas (Nominatim, Overpass/FOSSGIS, OSM ODbL, GitHub Pages/Actions) a cada release. Refresh opcional não incluído. Verificar `curl` 200 do `index.html` e `css/style.css`, assets `js/app.js`, navegação hash, refresh em rota profunda, viewport, CSP console. Falhas conhecidas: sem verificação HTTP, verificação OSM incompleta, Overpass temporariamente indisponível; nenhum resultado falso.

## Atribuição

**© OpenStreetMap contributors (ODbL).** Dados: https://www.openstreetmap.org/copyright · ODbL 1.0. Fonte OSM + Nominatim + Overpass. Reportar erros: https://www.openstreetmap.org/fixthemap. Código MIT; dados OSM permanecem ODbL com atribuição. Sem alegação de endosso.
