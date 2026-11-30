# Changelog

Todas as mudanças relevantes deste projeto serão documentadas aqui.

## [v2.2.0] - 2026-11-30 (Em Preparação)

### Added

- **Internacionalização Nativa do Aplicativo Desktop (`PT-BR` + `English` + `Español`):**
  - **Motor i18n Próprio, Tipado e Sem Dependências (`apps/desktop/frontend/src/i18n/`):** Implementação de `index.tsx`, `locales/pt-BR.ts`, `locales/en.ts` e `locales/es.ts` com detecção automática de idioma do sistema operacional (`navigator.languages` + `Intl`, com fallback internacional para Inglês fora de `pt`/`es`), troca instantânea em **Configurações → Idioma / Language** (sem reiniciar o app), persistência local e carregamento sob demanda (*lazy loading*) dos pacotes em inglês (`en-*.js`, ~14,8 kB gzip) e espanhol (`es-*.js`, ~16,6 kB gzip).
  - **Cobertura Integral da Interface (Ciclos 1–9):** Tradução completa da barra lateral, barra de ferramentas, painel lateral de **Itens Vinculados** (links de saída, backlinks, tarefas e fluxos), **Minhas Conexões** (`ConnectionsGraphView.tsx`), **Fluxo de Ideias** (`IdeaFlowCanvas.tsx`, `IdeaFlowDialog.tsx`, `IdeaNodeLinkModal.tsx`), **Listas & Tarefas** (`TaskListView.tsx`, `TaskListDialog.tsx`), **Editor de Código Monaco** (`CodeEditor.tsx`, `CodePreviewModal.tsx`), **Galeria de 26 Templates** (`NoteTemplatesModal.tsx`), **Stickers** (`StickerBoardDialog.tsx`), **Modo Foco PiP** (`FocusStandaloneWindow.tsx`), **Configurações & Sincronização Turso** (`SettingsDialog.tsx`, `SyncProfilePanel.tsx`, `ConflictDialog.tsx`, `OrganizationDialog.tsx`) e todos os blocos ricos (`CalculationNode.tsx`, `CalloutNode.tsx`, `ToggleNode.tsx`, `NoteLinkNode.tsx`, `MathNodes.tsx`, `MermaidNode.tsx`).

- **Portal Oficial Trilíngue (`site/en/` e `site/es/`):**
  - **Páginas Completas em Inglês e Espanhol:** Criação de `site/en/{index,features,screenshots,help}.html` e `site/es/{index,funciones,capturas,ayuda}.html`, com seletor contextual `PT | EN | ES` no cabeçalho desktop e no menu mobile (`styles.css`).
  - **Script Principal Trilíngue & Detecção Automática no 1º Acesso (`site/index.html`, `site/assets/js/script.js`):** Redirecionamento automático e amigável a SEO na raiz (`/`) conforme o idioma do navegador (`pt*` → `/`, `es*` → `/es/`, `en*` ou demais idiomas → `/en/`), com persistência da escolha manual ao clicar no seletor `PT | EN | ES` (`magnetares:site-lang`) e interface de downloads 100% trilíngue.

- **Guias de Uso Multilíngues (PT / EN / ES):**
  - **Guia em Português (15 capítulos):** Novo capítulo `site/guia/15-idiomas-seguranca.md` documentando a internacionalização e o endurecimento de segurança da v2.2.0, com `site/guia/manifest.json` atualizado para `v2.2.0`.
  - **User Guide em Inglês (6 capítulos):** Novo portal interativo `site/en/guide.html`, `site/en/guide/manifest.json` e capítulos `01-getting-started.md` a `06-shortcuts-reference.md`.
  - **Guía de Uso em Espanhol (6 capítulos):** Novo portal interativo `site/es/guia.html`, `site/es/guia/manifest.json` e capítulos `01-primeros-pasos.md` a `06-atajos-referencia.md`.

- **Documentação Oficial da Release v2.2.0:**
  - Publicação do artigo `site/posts/v2-2-0.md` registrado em `site/posts/posts.json` e adição do card de destaque e pílula `#v2.2.0` no topo de `site/release.html`.

### Changed

- **Gerador Estático de SEO & SSG (`tools/build_site_seo.py`):** Expandido para pré-renderizar **27 capítulos de guia** (15 PT + 6 EN + 6 ES) e **17 artigos do blog** (com remoção de frontmatter YAML), injetar `hreflang` bidirecional e seletor contextual entre os 3 idiomas (incluindo `guia-usuario.html` ↔ `en/guide.html` ↔ `es/guia.html`) e regenerar `site/sitemap.xml` (61 URLs), `site/feed.xml` e `site/llms.txt`.
- **Navegação Unificada nos Portais EN/ES:** Todos os cabeçalhos, drawers mobile e rodapés de `/en/` e `/es/` agora apontam diretamente para `guide.html` e `guia.html`.

### Security

- **Renderização KaTeX Endurecida:** Todas as chamadas `katex.renderToString(...)` em `MathNodes.tsx`, `ToggleNode.tsx` e `exportUtils.ts` agora aplicam `trust: false`, `strict: "ignore"` e `maxExpand: 1000`, bloqueando injeção de HTML inseguro e ataques DoS por expansão de macros.
- **Validação Estrita de URLs Externas:** `openExternalURL` (`App.tsx`) e `openExternal` (`SettingsDialog.tsx`) permitem exclusivamente os protocolos `http:` e `https:`, bloqueando `javascript:`, `file:` e esquemas arbitrários do sistema operacional.
- **Isolamento de Janelas Auxiliares:** Fallbacks de `window.open` (`App.tsx`, `FocusStandaloneWindow.tsx`) protegidos com `encodeURIComponent` e `noopener,noreferrer`.
- **Proteção contra *Prototype Pollution*:** O motor i18n (`src/i18n/index.tsx`) bloqueia chaves sensíveis (`__proto__`, `constructor`, `prototype`) na resolução dinâmica de traduções.
- **Sanitização no Portal Web:** Adição de **DOMPurify** na renderização de Markdown nos 3 Guias de Uso (`guia-usuario.html`, `en/guide.html`, `es/guia.html`), além de validação `https:` (`sanitizeDownloadUrl`) e criação segura de DOM (sem `innerHTML`) para links de download em `site/assets/js/script.js`.

## [v2.1.0] - 2026-11-23

### Added

- **Galeria de Templates de Notas (Exclusiva para Notas Estruturadas):**
  - **Catálogo de 26 Modelos Nativos TipTap (`noteTemplates.ts`):** Templates prontos construídos diretamente com os blocos ricos do editor (**Tabelas**, **Checklists**, **Callouts**, **Toggles**, **Diagramas Mermaid** e **Fórmulas KaTeX/mhchem**) e interpolação automática de data (`{{hoje}}` e `{{mes_ano}}`), organizados em 10 áreas do conhecimento:
    - *Corporativo & Reuniões:* Pauta & Ata de Reunião Executiva, Reunião 1:1 (Liderança & Feedback) e Registro de Decisão (Decision Log / ADR).
    - *Produto & PO:* PRD — Requisitos de Produto, Product Discovery & Hipótese e Planning & Refinamento de Sprint.
    - *Briefings & Projetos:* Briefing de Projeto / Campanha, Kickoff & Plano de Projeto e Post-Mortem & Análise de Incidente.
    - *Saúde & Clínica:* Prontuário / Evolução Clínica SOAP, Estudo de Caso Clínico (Residência / Discussão) e Registro de Sessão (Psicologia & Terapia).
    - *Exatas & Engenharia:* Relatório de Prática de Laboratório (KaTeX + `mhchem`), Memorial de Cálculo de Engenharia e RFC — Arquitetura Técnica de Software.
    - *Jurídico & Negócios:* Parecer Jurídico & Análise Contratual, Business Case & Viabilidade Financeira e Reunião Comercial Consultiva (SPIN / BANT).
    - *Educação & Ensino:* Plano de Aula & Workshop Didático e Simulado & Questões Comentadas (com gabaritos em Toggle).
    - *Criativo & Mídia:* Roteiro de Vídeo, Podcast ou Aula e Roteiro de Entrevista (UX Research).
    - *Acadêmico & Pesquisa:* Artigo Acadêmico (Pronto para ABNT) e Fichamento & Estudo Ativo.
    - *Pessoal & Diário:* Diário Pessoal & Reflexão Diária e Planejamento Semanal Pessoal.
  - **Modal Ampliado em 3 Colunas com Pré-visualização Estruturada (`NoteTemplatesModal.tsx`):** Navegação lateral por área do conhecimento com contadores, catálogo central com busca instantânea, pré-visualização visual dos blocos antes da aplicação, opção de aplicar etiquetas sugeridas e aplicação segura em notas já preenchidas (*Inserir ao final*, *Substituir nota* ou *Criar nova nota*).
  - **Acesso Rápido em Notas Novas/Vazias:** Botão dedicado de **Templates** no cabeçalho de notas não-`code` e barra discreta de acesso rápido em notas vazias com chips para os modelos mais utilizados.
  - **Templates Personalizados no SQLite (`0017_note_templates.sql`, `note_templates.go`, `app.go`):** Nova tabela `note_templates` e APIs Wails (`ListNoteTemplates`, `SaveNoteTemplate`, `DeleteNoteTemplate`) permitindo salvar qualquer nota estruturada como modelo reutilizável na aba **Meus Templates**.

- **Módulo "Conexões" — Mapa Visual de Conhecimento e Vínculos Bidirecionais:**
  - **Mapa de Grafos Interativo (`ConnectionsGraphView.tsx`, `connectionsLayout.ts`):** Nova seção **CONEXÕES → Minhas Conexões** na barra lateral com motor de simulação física (force-directed layout) para visualizar o ecossistema completo de notas, cadernos de código e etiquetas.
  - **Ícones Vetoriais Sugestivos e Grau de Conexão nos Nós:** Cada nó do grafo renderiza ícones visuais dedicados por categoria (Documento para notas, `< />` para notas de código e `#` para etiquetas) acompanhados de selos numéricos com o total de vínculos diretos.
  - **Explorador Lateral e Inspetor de Nós no Mapa:** Painel lateral retrátil com botão discreto de alternância para busca e navegação rápida em acervos extensos de notas e etiquetas, filtros combinados por pasta, etiqueta, nós isolados e profundidade de subgrafo (1 a 3 saltos), além de inspetor detalhado com conexões de saída, menções recebidas (backlinks) e expansão progressiva de ramos.
  - **Vínculos Inline entre Notas (`[[Nota]]` e `NoteLinkNode.tsx`):** Extensão do editor estruturado com autocompletar instantâneo ao digitar `[[`, seletor na barra de ferramentas do editor e renderização de pílulas clicáveis com navegação direta entre notas e preservação em exportações (Markdown, HTML, TXT e DOCX ABNT).
  - **Acesso Rápido a Vínculos e Painel Lateral de Conexões no Editor:** Botão compacto com ícone e contador numérico no cabeçalho da nota (ao lado dos botões de Nuvem e Exportar) que abre o **Painel Lateral de Vínculos & Etiquetas** para inserir links no texto com 1 clique, filtrar por pasta com droplist suave (`CustomSelect`), gerenciar etiquetas e navegar por notas relacionadas.
  - **Indicadores Visuais de Conexão nas Notas:** Selos de contagem de vínculos diretos e conexões por etiquetas exibidos nos cartões da lista de notas, na barra de localização da nota ativa e no painel resumo alinhado à borda inferior do documento.
  - **Modal de Editor Completo em Janela Separada:** Abertura instantânea de qualquer nota vinculada ou nó do grafo em um modal de janela flutuante com o editor completo (`StructuredEditor`), gerenciamento de etiquetas e opção de destacar para janela nativa independente do sistema operacional.
  - **Persistência SQLite e Sincronização (`0016_note_links.sql`, `note_links.go`):** Nova tabela `note_links` com extração automática de vínculos ao salvar ou sincronizar notas com a nuvem Turso e limpeza automática de integridade no motor de conformidade (`compliance.go`).

- **Instaladores Nativos para Windows (`.exe` NSIS e `.msi` WiX):**
  - **Instalador Setup NSIS (`magnetares.nsi`):** Geração automatizada de `Magnetares-Notes-Windows-x64-Setup.exe` com interface em Português (BR) e Inglês, criação de atalhos no Menu Iniciar e Área de Trabalho, ícone oficial e registro oficial de desinstalador no Windows.
  - **Instalador Corporativo MSI (`MagnetaresNotes.wxs`):** Geração automatizada de `Magnetares-Notes-Windows-x64.msi` via WiX Toolset v4 com `UpgradeCode` fixo para atualizações limpas (MajorUpgrade) e implantação corporativa.

- **Empacotamento Oficial Linux (Flatpak, Snap & Metadados AppStream):**
  - **Metadados AppStream & Desktop Entry (`packaging/linux/`):** Criação de `io.github.vitorkrewer.MagnetaresNotes.metainfo.xml` (descrição multilíngue, screenshots oficiais, categorias, classificação OARS e histórico de releases) e `io.github.vitorkrewer.MagnetaresNotes.desktop`.
  - **Pacote Flatpak (`packaging/flatpak/`):** Manifesto `io.github.vitorkrewer.MagnetaresNotes.yml` sobre `org.gnome.Platform` 47 e geração automática do bundle `Magnetares-Notes-Linux-x64.flatpak` no pipeline de release.
  - **Pacote Snap (`packaging/snap/`):** Manifesto `snapcraft.yaml` (`core22`, confinamento estrito, extensão `gnome` e plugs de sistema/cofre) com build automatizado (`build-snap`) gerando `Magnetares-Notes-Linux-x64.snap`.
  - **Enriquecimento do Pacote Debian (`.deb`):** Inclusão dos metadados AppStream em `/usr/share/metainfo/` dentro do `.deb`.

- **Portal de Downloads Atualizado (`site/`):**
  - Novos seletores de formato no portal para **Windows** (`Setup .exe`, `.msi`, executável direto `.exe` e portátil `.zip`) com detecção automática dos novos artefatos na API de Releases do GitHub.

### Changed

- **Notificações Toast com Auto-fechamento:** Mensagens de sucesso (`success`) e informação (`info`) desaparecem automaticamente após 3,5s / 4s, mantendo avisos e erros visíveis até dispensa manual.
- **Refinamentos de Interface (Conexões & Editor):** Remoção de painel lateral duplicado no mapa de conexões, substituição da droplist nativa de pastas por `CustomSelect`, compactação dos botões de ação no painel de vínculos (ícone `+` dedicado) e alinhamento inferior do cartão **Conexões desta nota**.

## [v2.0.0] - 2026-11-12

### Added

- **Novo Módulo "Fluxo de Ideias" (Mapas Mentais, Diagramas e Fluxogramas Interativos):**
  - **Navegação Dedicada na Barra Lateral:** Nova seção **Fluxo de Ideias** posicionada logo abaixo de **Stickers**, com item **Meus Fluxos** e atalho `+` de criação instantânea.
  - **Hub de Gerenciamento com Visualização Dupla e CRUD Completo:** Alternância entre visualização em **Cards** e **Lista** (com preferência salva), busca em tempo real, criação, edição de metadados (título, descrição, paleta de 10 cores e 8 ícones), duplicação de fluxos e exclusão segura com confirmação.
  - **Canvas Vetorial Interativo de Alta Definição:** Ao selecionar um fluxo, o mapa mental abre na mesma tela com grade pontilhada escalável em alta definição, pan fluido, minimapa interativo, controle de **zoom de alta precisão (15% a 350%)**, opção **Ajustar à Tela** e Snap-to-Grid opcional.
  - **Múltiplos Tipos de Nós & Edição Rica:** Suporte a nós de **Tópico Central**, **Ideia / Conceito**, **Decisão / Condição**, **Anotação Rápida**, **Grupo / Contêiner** redimensionável e **Referência Magnetares**, com edição inline por duplo clique, redimensionamento, seleção, histórico de **Desfazer / Refazer (`Ctrl+Z` / `Ctrl+Y`)**, duplicação (`Ctrl+D`) e painel inspetor lateral.
  - **Conexões Inteligentes:** 4 pontos de conexão por nó (*top, right, bottom, left*) com pré-visualização ao vivo durante o arraste, curvas **Bezier**, **Degrau Ortogonal** e **Linha Reta**, setas direcionais, modo animado/tracejado, cores personalizadas e rótulos editáveis.
  - **Referências Cruzadas Granulares com Hyperlink Direto & Sincronização de Nomes:** O **Nó de Referência Magnetares** permite buscar e vincular **Notas**, **Listas de Tarefas**, **Tarefas individuais**, **Quadros de Stickers** ou **Stickers individuais**, gerando um hyperlink interativo (`Abrir ↗`) que navega diretamente para o item (selecionando a tarefa no inspetor ou destacando o sticker no mural) e atualiza automaticamente seu rótulo no mapa caso o item original seja renomeado.
  - **Exportação em PNG de Alta Qualidade:** Renderização vetorial offscreen em alta resolução (escala 2.5x) respeitando o tema ativo (Claro ou Escuro), com salvamento nativo via diálogo do sistema operacional (`ExportIdeaFlowPNG`).
  - **Persistência Local-First, Sincronização Turso & Compliance:** Novas tabelas `idea_flows`, `idea_nodes` e `idea_edges` (`0015_idea_flows.sql`), sincronização bidirecional LWW com Turso (`sync_idea_flows`, `sync_idea_nodes`, `sync_idea_edges`) e auditoria automática de integridade (`ensureIdeaFlowCompliance`).

- **Sistema de Notificação de Atualizações & Aba "Sobre" em Configurações:**
  - **Metadados Embutidos de Versão (`version.go`):** Versão atual (`AppVersion`) e data de compilação (`AppBuildDate`) injetadas automaticamente nos builds multiplataforma via GitHub Actions (`release.yml`), expostas ao frontend por `GetAppInfo()`.
  - **Verificação Automática e Manual de Updates (`CheckForUpdates`):** Checagem silenciosa em segundo plano na inicialização do app e notificação discreta no canto inferior direito quando uma nova release é publicada, com opção de baixar diretamente no navegador padrão (`OpenExternalURL`), abrir a aba Sobre ou dispensar o aviso.
  - **Nova Aba "Sobre" em Preferências & Configurações:** Exibe a versão atual com data, breve descrição da aplicação, botão para verificar atualizações em tempo real e informações do desenvolvedor com links oficiais.

- **Fluxo Seguro de Troca do Local do Banco de Dados (`database_location.go`):**
  - **Seletor Nativo & Inspeção Prévia:** Novo botão **Procurar...** (`BrowseDatabaseDirectory`) e inspeção automática de permissão de escrita e existência de banco `.db` no destino (`InspectDatabasePathTarget`) antes de qualquer alteração.
  - **Modal de Confirmação Guiada & Backup Atômico:** Permite escolher explicitamente entre **Copiar dados atuais** (via `VACUUM INTO` + `PRAGMA integrity_check`), **Usar banco existente no destino** ou **Iniciar banco limpo**, gerando sempre um backup automático de segurança em `recovery/pre-move-*.db` com rollback em caso de falha e opção **Restaurar local padrão** (`ResetDatabasePathToDefault`).

- **Alternância Rápida de Tema na Barra Lateral:**
  - Adicionado botão dedicado (ícone **Sol / Lua**) ao lado de Configurações no rodapé da barra lateral para alternar instantaneamente entre os temas **Claro** e **Escuro**.

### Changed

- **Seletores Dropdown Estilizados (`CustomSelect`):** Substituição de todos os 13 `<select>` nativos da aplicação (editor, tarefas, organização, configurações e canvas) por um componente customizado via portal com animação suave, detecção automática de espaço (cima/baixo), navegação por teclado e suporte aos temas Claro e Escuro.
- **Barra de Título Mais Enxuta:** Altura da `.titlebar` reduzida de `36px` para `28px` (com `.shell` ajustado para `calc(100vh - 28px)`), ampliando a área útil de leitura e criação.
- **Abas de Configurações Simplificadas:** Rótulos ajustados para uma única linha limpa (**Geral**, **Armazenamento**, **Sincronização**, **Sobre**).
- **Documentação & Portal Web:** Atualização do `README.md`, adição do capítulo `12-fluxo-de-ideias.md` no Guia de Uso (GitBook), inclusão da `v2.0.0` em `site/release.html` e publicação do artigo da v2.0.0 no blog com capturas de tela reais.

## [v1.9.0] - 2026-11-03

### Added

- **Exportação Nativa em Documento PDF (`.pdf`):**
  - **Emissão Vetorial 100% Offline e Local-First (`pdfExport.ts`):** Geração direta de documentos PDF 1.4 (`A4 Portrait`) em memória com texto vetorial selecionável e pesquisável (`WinAnsiEncoding`), sem depender de internet ou do diálogo de impressão do navegador.
  - **Suporte Integral aos Blocos do Magnetares:** Renderização vetorial de títulos, parágrafos formatados (negrito, itálico, tachado, código inline, grifo e cores), listas, checklists com caixas de seleção vetoriais âmbar e linha de tachado em itens concluídos, citações, tabelas com repetição de cabeçalho entre páginas, *callouts* acadêmicos coloridos, *toggles* de estudo ativo, fórmulas matemáticas/químicas, diagramas Mermaid.js e notas de código.
  - **Rodapé Institucional e Paginação Automática:** Todas as páginas recebem rodapé padronizado (*"Gerado via Magnetares Notes"*), título da nota, data/hora de edição e numeração de páginas (`1/N`).
  - **Diálogo Nativo do Sistema Operacional:** Nova opção **Documento PDF (.pdf)** no menu dropdown de exportação acionando `bridge.ExportNoteFile` com filtro `*.pdf` e fallback de download em navegadores.

- **Exportação de Artigos Acadêmicos no Padrão ABNT (.docx):**
  - **Emissão 100% Offline e Local-First:** Geração direta de documentos Microsoft Word (`.docx`) em memória sem dependência de internet ou processamento externo na nuvem.
  - **Margens Oficiais ABNT (NBR 14724):** Superior 3 cm, Esquerda 3 cm, Inferior 2 cm e Direita 2 cm.
  - **Tipografia e Espaçamento Normatizados:** Fonte Arial tamanho 12 pt no corpo do texto, espaçamento entre linhas de 1,5 linha e recuo de primeira linha de 1,25 cm nos parágrafos.
  - **Título e Seções Numeradas (NBR 6024):** Título principal do artigo centralizado em 14 pt negrito maiúsculo; seções e subseções primárias, secundárias e terciárias numeradas com diferenciação tipográfica normativa.
  - **Citações Longas Diretas (NBR 10520):** Citações textuais com mais de 3 linhas destacadas com recuo de 4 cm à esquerda, fonte tamanho 10 pt, espaçamento simples e sem aspas.
  - **Tabelas Acadêmicas Normatizadas (IBGE / ABNT):** Bordas horizontais superior e inferior nítidas, sem bordas verticais externas, texto em 10 pt, numeração consecutiva com título acima ("Tabela X") e indicação de fonte abaixo ("Fonte: ...").
  - **Fórmulas e Diagramas Técnicos:** Centralização de fórmulas matemáticas e diagramas Mermaid estruturados com identificação de figura e autoria.
  - **Caixas Semânticas (Callouts):** Conversão limpa de teoremas, experimentos e notas com recuo e borda lateral estilizada no Word.
  - **Seção de Referências Bibliográficas (NBR 6023):** Alinhamento justificado à esquerda, espaçamento simples entre linhas e espaçamento entre referências individuais.
  - **Integração Discreta na Barra de Ferramentas:** Nova opção discreta **Artigo ABNT (.docx)** adicionada ao menu dropdown de exportação, acionando o diálogo nativo do sistema operacional (`bridge.ExportNoteFile`) com suporte a download em navegadores.

- **Modo Foco em Janela Independente (Multi-Window / Picture-in-Picture):**
  - **Janela de SO Independente:** Permite destacar qualquer nota em uma segunda janela nativa e independente do sistema operacional, perfeita para posicionar lado a lado com reprodutores de vídeo, aulas online ou em múltiplos monitores.
  - **Acesso Contínuo ao Magnetares:** A aplicação principal continua 100% aberta e navegável, permitindo ao usuário consultar listas de tarefas, checklists, stickers, pastas e outras anotações enquanto redige na janela destacada.
  - **Sincronização em Tempo Real:** Comunicação bidirecional contínua entre a janela de foco e o aplicativo principal (via `BroadcastChannel` e SQLite WAL), sincronizando edições e salvamentos automáticos instantaneamente.
  - **Fixar no Topo (Always-on-Top):** Botão dedicado na barra de título da janela de foco para mantê-la flutuando sobre qualquer outro programa ou reprodutor de vídeo.
  - **Card de Estado na Janela Principal:** Espaço do editor na aplicação principal exibe aviso amigável de *Modo Foco Ativado* com botão de retorno em um clique (*Retornar edição para esta janela*).
  - **Atalhos e Controles de Janela:** Suporte a arrasto nativo da barra de título, controles de janela (minimizar, restaurar/maximizar, fechar), atalho `Esc` para retornar ao app e `Ctrl+S` para forçar salvamento.
  
- **Versão Portable Multiverse (Universal Cross-Platform):**
  - **Pacote Universal para Pendrive:** Um único arquivo ZIP (`Magnetares-Notes-Multiverse-Portable.zip`) contendo os executáveis para Windows (`.exe`), Linux (`.AppImage`) e macOS (`.app`) compartilhando uma única pasta `./data/magnetares.db`.
  - **Resolução de Caminhos Agnóstica:** Detecção automática de ambiente em tempo de execução:
    - Linux AppImage: leitura de `$APPIMAGE` para gravação na unidade onde o arquivo foi executado.
    - macOS: travessia de bundle (`Contents/MacOS/`) para localização da pasta `data/` na raiz do dispositivo.
    - Windows: isolamento de cache do WebView2 (`./data/webview`) para operação limpa sem resíduos na máquina hospedeira.
  - **Automação no Release:** Geração e empacotamento automático do pacote Multiverse via GitHub Actions com manual `LEIA-ME-MULTIVERSE.txt` e permissões de execução preservadas.

- **Fórmulas Matemáticas com LaTeX (KaTeX Local-First para Engenharia e Exatas):**
  - **Suporte Duplo (Inline & Bloco):** Renderização de fórmulas em linha (`$latex$`) perfeitas para anotações teóricas e fórmulas em bloco centralizado (`$$latex$$`) ideais para deduções, equações de estado e matrizes.
  - **100% Offline e Local-First:** Integração nativa com a biblioteca KaTeX e empacotamento completo de todas as fontes matemáticas vetoriais (`KaTeX_Main`, `KaTeX_Math`, `KaTeX_AMS`, etc.) no binário pelo Vite, eliminando qualquer dependência de internet ou chamadas externas a CDNs.
  - **Editor Interativo com Live Preview:** Modal de edição instantânea com renderização visual da fórmula em tempo real e detecção de erros de sintaxe com alertas amigáveis.
  - **Teclado Visual de Símbolos de Engenharia:** Painel de chips de inserção rápida categorizado em 4 conjuntos práticos:
    - *Básico:* frações `\frac{a}{b}`, raízes $\sqrt{x}$, $\sqrt[n]{x}$, expoentes $x^2$, índices $x_i$, $\pm$, $\times$, $\approx$, $\le$, $\ge$, $\infty$.
    - *Cálculo & Física:* integrais definidas $\int_a^b$, integrais duplas $\iint$, somatórios $\sum$, produtórios $\prod$, derivadas parciais $\frac{\partial f}{\partial x}$, limites $\lim$, vetores $\vec{v}$, gradiente $\nabla$.
    - *Letras Gregas:* alfabeto grego completo para física e engenharias ($\alpha$, $\beta$, $\gamma$, $\Delta$, $\theta$, $\lambda$, $\mu$, $\pi$, $\rho$, $\sigma$, $\tau$, $\omega$, $\Omega$).
    - *Modelos de Engenharia:* templates prontos para Bhaskara, Lei de Ohm, Potência Elétrica, Matrizes $2 \times 2$ e $3 \times 3$, Lei de Gauss e $E = m c^2$.
  - **Integração na Barra de Ferramentas:** Botão com ícone $\Sigma$ (*Fórmula matemática*) com suporte a conversão de seleção (selecionar texto na nota e clicar no botão preenche automaticamente a fórmula).
  - **Suporte Bidirecional em Markdown e HTML:**
    - Exportação Markdown preservando sintaxe padrão `$latex$` e `$$\nlatex\n$$`.
    - Importação inteligente de Markdown compilando equações `$latex$` e `$$latex$$` diretamente para os nós ricos e editáveis do TipTap.
    - Exportação HTML estática com KaTeX pré-renderizado de alta fidelidade e estilos embutidos para visualização em qualquer navegador.
  - **Design System Adaptável:** Suporte completo com contraste balanceado para os temas Claro e Escuro (`[data-theme="dark"]`).

- **Química e Bioquímica com Notação `mhchem`:**
  - Suporte nativo ao motor `mhchem` no KaTeX com a macro `\ce{...}` para fórmulas químicas, reações estequiométricas, cargas iônicas, equilíbrios ($\rightleftharpoons$), decaimento radioativo e reações bioquímicas.
  - Nova aba **Química & Bio** no modal de fórmulas com modelos prontos para estudantes de Farmácia, Química, Medicina e Bioquímica (Tampão bicarbonato sanguíneo, Respiração celular / Glicose, Pilha galvânica / Redox, etc.).

- **Caixas de Destaque Semânticas (*Callouts* Acadêmicos):**
  - Novo nó TipTap estruturado `CalloutNode` com 5 categorias acadêmicas predefinidas com ícones e bordas temáticas:
    - 💡 **Nota / Informação:** apontamentos gerais e ideias de estudo.
    - 📐 **Teorema / Definição:** definições formais, leis e corolários (Matemática e Física).
    - 🔬 **Experimento / Laboratório:** ensaios de bancada, métodos e dados empíricos.
    - ⚠️ **Atenção / Alerta Clínico:** contraindicações, alertas médicos/farmacológicos e cuidados críticos.
    - ⚡ **Exemplo Prático:** exercícios resolvidos e aplicações práticas.
  - Dropdown dinâmico integrado no cabeçalho do callout para alternar de categoria com 1 clique e botão de remoção discreto.
  - Suporte completo no ecossistema Markdown no padrão GFM/Obsidian (`> [!NOTE]`, `> [!THEOREM]`, `> [!EXPERIMENT]`, `> [!WARNING]`, etc.) e na exportação HTML.

- **Colar Inteligente de Planilhas e CSV para Tabelas:**
  - Conversão automática ao colar dados copiados do Microsoft Excel, Google Sheets ou arquivos `.csv`/`.tsv` separados por tabulação (`\t`).
  - Transforma instantaneamente dados brutos de medição de laboratório em tabelas estruturadas nativas do TipTap com cabeçalhos e linhas formatadas.

- **Blocos Expansíveis (*Toggles* para Estudo Ativo e Auto-teste):**
  - **Prática de Recuperação Ativa (*Active Recall*):** Permite ocultar respostas, deduções de fórmulas, diagnósticos ou resoluções de exercícios dentro de blocos sanfonados, criando cartões de auto-teste diretamente na nota.
  - **Fórmulas Matemáticas no Título/Pergunta:** Suporte a equações LaTeX inline (`$...$`) renderizadas em tempo real no próprio cabeçalho do toggle via KaTeX (ex: *"Qual a transformada de $\delta(t)$?"* ou *"Calcule $\int \frac{1}{x} dx$*).
  - **Botão Rápido Revelar / Ocultar (*Peek*):** Alternância instantânea de visibilidade com feedback visual suave, preservando o estado do cursor e o conteúdo do nó.
  - **Modo Auto-teste / Simulado na Barra de Ferramentas:** Botão global *Ocultar/Expandir todos os toggles* na barra de ferramentas do editor para recolher todas as respostas da nota em um clique e simular um teste prático antes de provas.
  - **Conteúdo Rico Irrestrito:** A área interna do toggle suporta múltiplos parágrafos, fórmulas KaTeX em bloco, checklists, callouts acadêmicos, tabelas e imagens.
  - **Compatibilidade Markdown e HTML Nativa:**
    - Exportação em Markdown padrão HTML5 compatível com GitHub e Obsidian (`<details><summary>Pergunta</summary>\n\nResposta\n</details>`).
    - Importação de notas e arquivos Markdown reconhecendo automaticamente tags `<details>` com conversão direta para os nós interativos do TipTap.
    - Exportação HTML estática estilizada com suporte a modo claro e escuro.

- **Diagramas Mermaid.js (Engenharia, Biologia, Computação e Saúde):**
  - **Renderização SVG Offline de Alta Resolução:** Motor Mermaid.js totalmente embutido e local no binário para geração de diagramas sem depender de internet, APIs ou servidores de renderização.
  - **Modelos Rápidos Integrados (Chips de 1 Clique):**
    - *Fluxogramas de Engenharia & Controle:* nós de processo, decisão, sensores e atuadores.
    - *Ciclos Bioquímicos:* rotas metabólicas completas (ex: Glicólise, Ciclo de Krebs e Fosforilação Oxidativa).
    - *Feedback Fisiológico:* homeostase e arcos reflexos (ex: regulação da glicemia por insulina/glucagon).
    - *Diagramas de Sequência:* comunicação entre atores, sistemas e banco de dados com numeração automática.
    - *Máquinas de Estados:* transições de estados e alarmes para eletrônica, firmware e automação.
    - *Mapas Mentais & Conceituais (Mindmaps):* hierarquias radiais para fisiologia, taxonomia e resumos teóricos.
    - *Modelagem de Dados (ER):* diagramas entidade-relacionamento com cardinalidades e atributos tipados.
  - **Editor Interativo com Live Preview:** Painel de alternância entre "Visualizar Diagrama" e "Editar Código", com suporte a indentação com `Tab`, detecção amigável de erros de sintaxe em tempo real e campo de legenda da figura.
  - **Controles de Escala & Zoom:** Botões de zoom-in, zoom-out e reset de zoom (50% a 200%) com cópia rápida do código para a área de transferência.
  - **Adaptação Dinâmica ao Tema:** Re-renderização automática e variáveis visuais sob medida para temas Claro e Escuro (`[data-theme="dark"]`).
  - **Compatibilidade Markdown e HTML:**
    - Exportação Markdown utilizando o bloco de código padrão do ecossistema técnico (```` ```mermaid ````).
    - Importação de arquivos Markdown convertendo automaticamente blocos ```mermaid` em nós ricos do TipTap.
    - Exportação HTML com tags semânticas `<figure><pre class="mermaid">` e legendas `<figcaption>`.

### Changed

- **UX da Barra Lateral & Lixeira Fixa:**
  - Desacoplamento do botão **"Apagadas recentemente"** da área de rolagem interna (`.sidebar-content`).
  - Posicionamento fixo na base da barra lateral (`.sidebar-footer-group`), ancorado logo acima do status da nuvem e preferências, facilitando o scroll contínuo e a expansão de dezenas de etiquetas.
- **Motor de Impressão e Exportação em PDF de Alta Fidelidade (@media print):**
  - **Eliminação de Molduras Coloridas, Fundo 100% Branco e Supressão de `wails.localhost`:** Configuração de `@page { size: A4 portrait; margin: 0mm !important; background: #ffffff !important; }` combinada com `box-decoration-break: clone` no contêiner de página (`.editor-page`), reset integral de variáveis CSS (`--bg`, `--paper`, `--panel`, `--list`, `--sidebar`) e `BackgroundColour` branco puro (`#ffffff`) no WebView2 (`main.go`), eliminando definitivamente a moldura colorida nas bordas da folha A4 e o cabeçalho/rodapé técnico do navegador (`wails.localhost:port`).
  - **Rodapé Institucional Padronizado ("Gerado via Magnetares Notes"):** Inclusão de rodapé estruturado (`.print-footer`) com linha divisória sutil, renderizado de forma fixa na base de todas as páginas impressas, contendo a marca oficial *"Gerado via Magnetares Notes"*, o título da nota e a data/hora da última edição.
  - **Calibração Tipográfica e Título Semântico (`<h1>`):** Substituição do campo `<input className="title">` por elemento `<h1 className="print-title">` nativo na impressão, garantindo quebra de linha suave sem truncamento para títulos extensos. Redimensionamento da tipografia do TipTap de `17px` (~13pt) para `10.5pt` com entrelinha `1.55`, gerando documentos compactos, harmônicos e profissionais.
  - **Tabelas com Layout Automático e Prevenção de Hifenação Quebrada:** Remoção do `table-layout: fixed` e `min-width: 90px` que causavam quebras desordenadas em palavras compridas (ex: *"Inconsistências"*), aplicando `table-layout: auto !important`, bordas refinadas (`0.75pt solid #c8c5bc`), cabeçalhos em tom neutro suave (`#f4f3ee`) e repetição automática de `thead` no topo de cada página.
  - **Prevenção de Quebras Indesejadas de Página:** Adicionado `break-inside: avoid` e `page-break-inside: avoid` rigoroso para fórmulas matemáticas KaTeX em bloco (`$$...$$`), diagramas Mermaid.js vetoriais (SVG), blocos sanfonados de estudo ativo (Toggles), caixas de destaque semânticas (Callouts), linhas de tabelas (`tr`), blocos de código e itens de checklist.
  - **Adaptação Total do Modo Escuro:** Normalização forçada de cores e contrastes na impressão (`print-color-adjust: exact`), convertendo fundos escuros para fundos limpos e textos para preto puro (#111), eliminando problemas de textos invisíveis ao imprimir no tema escuro.
  - **Revelação Inteligente de Toggles para Estudo:** Na impressão, todos os blocos sanfonados revelam automaticamente suas respostas e deduções, ocultando botões interativos (chevrons, botões de revelar/excluir) para gerar apostilas e resumos de estudo perfeitos.
  - **Diagramas Mermaid Vetoriais Escalados:** Remoção de barras de ferramentas, botões de edição/zoom e formulários de código durante a impressão, mantendo apenas o diagrama SVG nítido em tamanho ajustado à página A4 e sua legenda.
  - **Suporte a Múltiplas Páginas para Notas de Código:** Substituição da área fixa do Monaco Editor por visualizador paginado (`.code-print-view`), permitindo imprimir arquivos de código extensos sem cortes.
  - **Nomeação Automática do Arquivo PDF:** O título da nota ativa é temporariamente associado ao documento antes de invocar `window.print()`, sugerindo o nome real da nota no diálogo nativo de salvamento em PDF.
  - **Suporte ao Modo Foco:** Replicação integral dos padrões e do rodapé institucional na janela destacada (`FocusStandaloneWindow`).
- **Padronização e Conformidade de Nomenclatura (Monorepo):**
  - Módulos Go atualizados para refletir o monorepo canônico no GitHub: `github.com/vitorkrewer/magnetares-notes/apps/desktop` e `github.com/vitorkrewer/magnetares-notes/apps/api`.
  - Manifesto frontend renomeado para `"magnetares-notes-frontend"`.
  - Limpeza de binários locais compilados em `apps/api` e adição de documentação arquitetural e de segurança com `apps/api/README.md`.
- **Simetria no Exportador Markdown:**
  - Suporte completo a todos os níveis de cabeçalho (`h1` a `h6`), blocos de código com linguagem, tachado (`~~`), destaques (`==`), código inline e links no `exportToMarkdown`.

### Fixed

- **Compilação e Importação Rica de Markdown (`.md`, `.markdown`, `.txt`):**
  - Correção na importação de notas: anteriormente arquivos Markdown eram injetados como parágrafos de texto puro sem interpretação de sintaxe.
  - Integração do pipeline `marked` + TipTap `generateJSON` via `editorExtensions.ts`, compilando títulos, listas, checklists nativas (`taskList`/`taskItem`), tabelas (`table`), blocos de código e marcas inline (`**negrito**`, `*itálico*`, `==destaque==`, `~~tachado~~`).
  - Extração inteligente de título (suporte a frontmatter YAML e `# Título` no topo sem duplicação no corpo).
  - Normalização automática de `bodyText` para indexação de busca e reconexão com contadores e badges de checklist no SQLite (`checklistTotal` e `checklistOpen`).

## [v1.8.0] - 2026-10-12

### Added

- **Nova funcionalidade Listas & Tarefas:**
  - Módulo completo de produtividade pessoal integrado nativamente à barra lateral, logo abaixo do módulo de Notas e acima de Etiquetas.
  - Hierarquia de quatro níveis: **Listas** ➔ **Tarefas** ➔ **Subtarefas (Checklists)** ➔ **Múltiplas Notas anexadas**.
  - Lista padrão do sistema protegida **"Entrada"** (`list-inbox`) provisionada automaticamente para triagem de pendências.
  - Diálogo de criação e personalização de listas (`TaskListDialog`) com nome, seleção de paleta de cores e ícones temáticos (Caixa de entrada, Trabalho, Pessoal, Compras, Estudo, Projetos, etc.).
- **CRUD Completo de Listas de Tarefas:**
  - Criação, edição de metadados, reordenação e contadores dinâmicos de tarefas abertas exibidos diretamente na barra lateral.
  - **Arquivamento de Listas (Soft-Delete / Modo Consulta):**
    - Capacidade de arquivar listas concluídas ou sazonais, retirando-as da visão ativa da barra lateral sem perder nenhuma tarefa ou histórico.
    - Seção recolhível dedicada **"Arquivadas (N)"** na barra lateral para consulta e restauração a qualquer momento.
    - Banner visual de modo consulta dentro de listas arquivadas com botão de restauração rápida em um clique (*Desarquivar Lista*).
  - **Exclusão Definitiva com Confirmação e Aviso de Nuvem:**
    - Diálogo de confirmação com advertência clara sobre a remoção permanente tanto no armazenamento local quanto na nuvem Turso conectada.
    - Botão alternativo *"Arquivar lista"* embutido no modal de confirmação para prevenir perda acidental de dados.
    - Exclusão em cascata (subtarefas, tarefas e listas) gerando lápides (*tombstones*) locais e remotas para evitar registros órfãos.
- **Painel Inspector & Gestão Detalhada de Tarefas (`TaskListView`):**
  - **Barra de Entrada Rápida (Quick-Add):** criação ágil de tarefas na lista ativa pressionando `Enter`, com seletores de prioridade distintos (🔥 Alta, ⚠️ Média, ⬇️ Baixa, ➖ Nenhuma) e data de vencimento.
  - **Filtros e Busca Interna:** alternância instantânea entre *Todas*, *Incompletas* e *Concluídas*, além de busca textual em tempo real no título e nas notas.
  - **Painel Lateral de Detalhes:** edição inline imediata de título (com valor preenchido da tarefa selecionada), mudança de lista de destino, prioridade e prazo com formatação de data relativa (*Hoje*, *Amanhã*, *Atrasada*).
  - **Checklist de Subtarefas:** criação e conclusão interativa de subtarefas com barra de progresso proporcional animada.
  - **Múltiplas Notas por Tarefa:** capacidade de anexar múltiplos cartões de anotações contextuais dentro de uma mesma tarefa, com registro de data/hora e edição/exclusão individual.
- **Ícones Semânticos Distintos por Nível de Prioridade:**
  - Substituição de bandeiras genéricas repetidas por ícones de silhueta e significado distintos:
    - 🔥 **Alta:** `Flame` (chama vermelha, comunicando urgência máxima).
    - ⚠️ **Média:** `AlertTriangle` (triângulo de atenção laranja).
    - ⬇️ **Baixa:** `ArrowDown` (seta descendente azul).
    - ➖ **Nenhuma:** `Minus` (traço neutro).
  - Exibição consistente nos botões rápidos de entrada (Quick-Add), nos badges dos cartões de tarefas e no painel Inspector lateral.
- **Diálogos Modais Nativos Centralizados (Eliminação de `window.confirm`):**
  - Eliminação completa de todos os prompts nativos do navegador (`window.confirm()`) que expunham cabeçalhos técnicos indesejados (`wails.localhost:port diz`).
  - Implementação de telas modais centralizadas, elegantes e perfeitamente integradas ao design system (`dialog-backdrop` e `organization-dialog`), com suporte a tema claro e escuro para:
    - Exclusão permanente de listas de tarefas na barra lateral com opção de arquivamento alternativo.
    - Exclusão permanente de tarefas com nome destacado e advertência de irreversibilidade.
    - Exclusão de notas anexadas à tarefa.
    - Restauração de emergência da nuvem nas Preferências.
    - Troca de perfil principal e remoção de partições antigas no painel de sincronização.
- **Sincronização em Nuvem em Tempo Real (Turso / LWW):**
  - Criação das tabelas remotas `sync_task_lists`, `sync_tasks` e `sync_subtasks` com resolução de conflitos *Last-Write-Wins* (LWW) baseada em relógio de servidor e IDs de mutação do cliente.
  - Sincronização imediata (`trySyncTaskEntitiesImmediately`) disparada ao criar, editar, arquivar ou excluir listas e tarefas quando conectado ao Turso.
  - Migração de banco local `0014_task_lists_archive.sql` adicionando suporte a `archived_at` com índice de consulta.
  - Estrutura de navegação (`Navigation`) atualizada para fornecer listas ativas e arquivadas (`ArchivedTaskLists`) em uma única consulta.

### Changed

- **Harmonia Visual e Conforto no Tema Claro:**
  - Calibração da variável de destaque `--accent` no tema claro para um tom âmbar/caramelo aquecido (`#b45309`), eliminando o amarelo ofuscante anterior e atendendo às normas de contraste WCAG AA.
  - Botão de adicionar notas reestilizado com visual neutro elegante que se integra com suavidade ao painel de inspeção.
  - Botões de ação rápida (subtarefas e submissão de tarefas) padronizados com o design system minimalista da aplicação.

### Fixed

- **Assinatura do Método Bridge `ListTasks`:**
  - Corrigido erro de parsing no Wails bridge (`expected 2 arguments, received 1`) alinhando a chamada no frontend com a assinatura do backend Go (`listID, filter`).
- **Carregamento e Edição de Título no Painel Inspector:**
  - Resolvido problema em que a abertura de uma tarefa exibia um campo em branco em vez de carregar o título atual da tarefa selecionada para edição.
- **Persistência Local e Integridade de Tarefas no Sync:**
  - Garantida a persistência imediata das tarefas no SQLite local com chave estrangeira e status pendente antes de ciclos de sincronização com a nuvem, prevenindo exclusão acidental de tarefas recém-criadas.
- **Eliminação de Redundância na Interface de Notas:**
  - Removido o botão duplicado de adicionar notas no estado vazio das tarefas, mantendo um único ponto de controle limpo no cabeçalho da seção com suporte a clique direto no cartão de estado vazio.
- **Regras de Compliance e Integridade:**
  - Proteção estrita que impede arquivamento ou exclusão da lista raiz *Entrada* (`list-inbox`), assegurando que sempre exista um destino válido para triagem.
  - A rotina de conformidade (`ensureTaskListCompliance`) agora garante `archived_at = NULL` para a lista *Entrada* e vincula automaticamente tarefas órfãs.
- **Isolamento de Testes Unitários de Tarefas:**
  - Proteção no método `trySyncTaskEntitiesImmediately` para evitar chamadas de sincronização em tempo real contra o banco Turso remoto durante a execução de testes automatizados sem contexto do aplicativo.


## [v1.7.0] - 2026-10-08

### Added
- **Armazenamento**: Adicionada funcionalidade de backup e restauração de banco de dados (`CreateDatabaseBackup` e `RestoreDatabaseBackup`) nas Configurações. Essencial para criar snapshots locais ou mover bancos de dados, especialmente na versão Portable.
- **Armazenamento e Recuperação de Desastres**: Adicionado botão para *Apagar Banco Local e Restaurar da Nuvem* nas configurações avançadas, forçando o recarregamento do zero em caso de corrupção ou inconsistências graves. Um snapshot de segurança é criado automaticamente.
- **Painel "Perfil de sincronização"** em Preferências > Nuvem: mostra o perfil em uso, sua origem e o motor; lista as partições do banco remoto (principal, deste dispositivo, antigas), permite **tornar principal** outra partição e **remover** partições antigas após incorporá-las.
- Bridge: `GetSyncProfileInfo`, `ListRemoteSyncProfiles`, `SetPrimarySyncProfile`, `PurgeRemoteSyncProfile`; `SetSyncProfileID` passa a fixar o perfil no `config.json` (vazio volta ao automático).
- Testes multi-máquina com um Turso falso em memória (`sync_profile_test.go`).
- **Live Preview & Modo Apresentação de Protótipos:** Novo visualizador pop-up interativo para Notas de Código de tecnologias web (`HTML`, `XML`/`SVG`) e documentos formatados (`Markdown`). Permite testar, interagir e apresentar protótipos de interfaces ao vivo durante reuniões de equipe.
- **Simulador de Resoluções Responsivas (Viewport Switcher):** O modal de apresentação conta com alternância rápida entre três modos de tela:
  - 🖥️ **Desktop:** Largura integral (100%).
  - 📱 **Tablet:** Largura simulada de 768px com moldura e profundidade visual.
  - 📱 **Mobile:** Largura de 375px para validação de layouts verticais e responsividade para dispositivos móveis.
- **Modo Tela Cheia Imersivo (Presentation Mode):** Botão para expandir o protótipo para 100% da tela (100vw x 100vh) sem barras de ferramentas ou menus da biblioteca, ideal para compartilhamento de tela e demonstrações.
- **Ambiente de Execução Seguro (Sandboxed):** Protótipos HTML rodam de forma segura dentro de um `iframe` com atributo `sandbox` rigoroso, permitindo scripts de interação e botões sem expor o sistema local ou os dados internos do aplicativo.
- **Renderizador de Markdown Rico:** Notas de código em Markdown agora contam com pré-visualização completa estilizada de acordo com o design system do Magnetares (tabelas, citações, blocos de código com destaque, checklists e tipografia proporcional).
- **Controles Rápidos no Preview:** Botão de recarregamento rápido (*hot reload*), botão para abrir em nova janela do navegador e atalho rápido no teclado (`Esc`) para fechar.
- **Ícone Nativo para Texto Simples:** A linguagem *Texto simples* (`plaintext`) agora possui o ícone `FileText` dedicado no seletor de linguagem e na lista de sugestões.

### Fixed — Unificação da sincronização entre máquinas e nuvem

- **Perfil de sincronização definido pelo banco remoto:** o perfil (`user_id`) passa a ser registrado na própria nuvem (`sync_settings.primary_profile_id`). Na primeira sincronização de uma versão nova, ele é eleito preferindo a partição que **já tem dados**; todas as máquinas atualizadas adotam o mesmo valor, independentemente de como a URL foi digitada. Antes, uma máquina podia calcular outro perfil e sincronizar contra uma partição vazia sem nenhum erro.
- **Perfil canônico como candidato:** a URL normalizada (`libsql://`, `https://`, barra final, porta `:443` e maiúsculas) gera o mesmo perfil; URLs `libsql://host` mantêm o perfil da v1.6.0.
- **Transição com versões misturadas:** gravações de máquinas ainda na v1.6.0 em outras partições são **incorporadas** ao perfil principal a cada sincronização (vence a versão mais recente), **sem apagar a origem**. Máquinas antigas não recebem as edições das novas até serem atualizadas.
- **Troca de perfil segura:** sem acesso à nuvem o perfil nunca muda; quando muda, o SQLite local é copiado para `recovery\` antes do rebase.
- **Edições remotas descartadas por diferença de relógio:** uma nota local limpa ignorava uma revisão remota maior quando o relógio local estava adiantado. A revisão do servidor volta a ser a única autoridade.
- **Exclusão de nota nunca sincronizada abortava o sync direto:** a lápide local sem contraparte remota agora é liquidada localmente; exclusões dos dois lados convergem sem conflito (nos dois motores).
- **`note_type`/`language` divergentes:** linhas remotas antigas (`'richtext'`/vazio) e locais (`'rtf'`/`'plaintext'`) são normalizadas, evitando conflitos falsos entre conteúdos idênticos. A resolução "versão remota" passa a trazer tipo e linguagem da nota.
- **Outbox e diagnóstico:** pushes de pastas e etiquetas fecham suas entradas na outbox; esvaziar a lixeira não apaga mais entradas de pastas/etiquetas; o diagnóstico conta pendências reais (`sync_state`) de todas as entidades e deixa de copiar o hash local como se fosse o remoto.
- **Sincronização de stickers e quadros adesivos:**
  - O protocolo Hrana do Turso exige que argumentos de ponto flutuante sejam números JSON reais (ex.: `{"type":"float","value":1.5}`), e não strings (que o Turso rejeita com HTTP 400). Pela coluna `position` (REAL) em `sync_sticker_boards` e `sync_stickers`, as requisições de push falhavam e nenhum quadro ou sticker chegava à nuvem.
  - Implementada serialização/desserialização estrita de `float` em `TursoValue` no desktop e na API HTTP.
  - Falhas no envio ou puxada de stickers deixam de ser descartadas silenciosamente: são registradas no log da aplicação e informadas no resultado da sincronização.
  - Tratamento de colisão de nomes entre máquinas: se duas máquinas criarem quadros com o mesmo nome enquanto desconectadas, o quadro recebido ganha um sufixo numérico ("Ideias (2)") e sincroniza normalmente em vez de falhar pelo índice único do SQLite local.

### Changed

- **Motor de sincronização determinístico:** o desktop não sonda mais `http://localhost:8080`. O pipeline direto do Turso é o padrão; a API HTTP só é usada quando configurada explicitamente (`VITE_API_BASE_URL` ou `syncApiUrl` no `config.json`).
- **Troca de perfil com rebase:** ao mudar de perfil, o estado local é rebaseado (revisão-base zero, tudo pendente, novos mutation ids). Conteúdo idêntico converge; notas sem edição local recebem a versão da nuvem; só edições locais reais viram conflito — nunca sobrescrita silenciosa.
- `db/migrations/0007` alinha o esquema de referência ao criado por `InitSchema()`; defaults remotos de `note_type`/`language` iguais aos locais. `db/migrations/0008` e `InitSchema()` criam `sync_settings` (aditiva; ignorada pela v1.6.0).
- Migração local `0012_sync_profile_source.sql`: registra a origem do perfil gravado.

## [v1.6.0] - 2026-10-08

### Added

- **Formatação Avançada de Texto:** O editor *Rich Text* (Tiptap) ganhou suporte para Alinhamento de texto (Esquerda, Centro, Direita e Justificado).
- **Cores Customizadas:** Inserida ferramenta de coloração de texto com um menu flutuante elegante que inclui 20 cores predefinidas e modo de limpeza (Automático), removendo o antigo seletor nativo.
- **Espaçamento entre Linhas:** Inserido menu *dropdown* flutuante para alterar o espaçamento entre as linhas do texto (Simples, 1.15, 1.5 e Duplo).
- **Controle de Janela Dinâmico:** Botões de controle de janela no Windows (Minimizar, Maximizar e Fechar) foram movidos e reorganizados para a extremidade direita da `TitleBar`, alinhando-se ao comportamento padrão do sistema operacional.
- **Interface Otimizada:** O ícone de configurações foi transferido do rodapé (footer) para a barra superior de ferramentas na biblioteca (Sidebar).
- **Seção Colapsável:** A seção de Etiquetas da barra lateral agora permite contrair e expandir (com animação fluida) para economizar espaço de visualização quando existem muitas tags.
- **Sugestões de Etiquetas Inteligentes:** Ao adicionar uma etiqueta na nota, um elegante menu suspenso surge com sugestões enquanto você digita, baseando-se nas etiquetas que você já possui. Exibe os ícones coloridos, filtra as tags que a nota já contém, permite a navegação e a criação instantânea de novas caso não existam.
- **Modo Portátil Nativo (Pendrive Ready):** Suporte automático à execução portátil. Quando o aplicativo detecta a pasta `data/` ou o marcador `portable.dat` junto do seu executável, todas as configurações e o banco SQLite passam a ser salvos de maneira 100% isolada e autocontida no próprio dispositivo móvel/pendrive.
- **Licenciamento Source-Available (Não-Comercial):** Atualização formal da licença do projeto para uso pessoal e código de fonte disponível, assegurando a privacidade e transparência do código sem permitir uso comercial ou modificações sem aviso prévio.

### Changed

- Reorganização na barra de formatação (Toolbar): Os botões de Desfazer e Refazer foram reposicionados à esquerda do editor para facilitar o alcance e evitar grandes espaçamentos na versão contraída da janela.
- Resolução visual no dropdown de Linguagens das Notas de Código para evitar corte (clipping) do conteúdo pelo z-index conflitante do editor Monaco.

### Fixed

- **Exclusão Definitiva Segura (Tombstones):** Aprimorada a integridade de exclusões durante a sincronização em nuvem. Notas e etiquetas apagadas de vez ou movidas para a lixeira agora persistem seu status "apagado" de forma robusta e não renascem mais indevidamente de outras máquinas por sincronizações ativas. Além disso, as notas deletadas só são fisicamente apagadas após a nuvem confirmar o soft-delete, ocultando-se imediatamente da lixeira de forma transparente.
- **Legibilidade na Lixeira (Tema Escuro):** Resolvido o problema onde o conteúdo do editor se tornava invisível no tema escuro ao visualizar uma nota que estava na lixeira (somente-leitura). A estilização agora usa opacidade adaptativa ao invés de cor fixa, restaurando a leitura.

## [v1.5.0] - 2026-10-07

- **Nova funcionalidade Code Snippets:** Suporte nativo e de primeira classe para notas de código, transformando o Magnetares Notes em um poderoso repositório para desenvolvedores (Gist-like).
- **Tipos de Notas Integrados:** Qualquer pasta agora pode conter anotações ricas (texto/Tiptap) ou snippets de código, garantindo que documentações de projeto e scripts convivam de forma harmônica na mesma árvore de pastas.
- **Integração com Monaco Editor:** O motor que alimenta o VS Code foi incorporado para Notas de Código, oferecendo numeração de linhas nativa, *code folding*, auto-fechamento de chaves, *syntax highlighting* perfeito e suporte avançado.
- **Seletor de Linguagens & Color Badges:** O cabeçalho das notas agora exibe um dropdown para a escolha entre dezenas de linguagens (Python, JS, Go, HTML, CSS, Bash, SQL, C++, etc). Na barra lateral da biblioteca, uma mini-etiqueta colorida (Color Badge) exibe o logotipo real da linguagem (graças à injeção da biblioteca Devicons), facilitando a localização visual dos arquivos.
- **Botão Inteligente "Copiar Código":** Inserido diretamente no novo *toolbar* do editor, permitindo copiar o script completo para a área de transferência em um clique com feedback visual animado.
- **Criação Rápida de Código:** A interface de navegação recebeu um ícone dedicado (<>) para criar Notas de Código diretamente na pasta ativa com um clique, sem precisar criar uma nota de texto primeiro e convertê-la.
- **Exportação Nativa:** O mecanismo de exportação entende a linguagem do seu snippet e exporta automaticamente com a extensão técnica correta (ex: salvar em arquivo `.py`, `.js`, `.sh`, `.go`).

### Changed

- A estrutura do banco SQLite (através da migração `0011_code_notes.sql`) foi expandida sem impacto de performance, acrescentando colunas dedicadas `note_type` e `language` nas anotações já existentes.

## [v1.4.0] - 2026-10-06

### Added

- **Nova funcionalidade Stickers:** mural de notas autoadesivas (post-its) organizado por quadros (*views*), posicionado na barra lateral logo acima de Etiquetas e abaixo de Pastas.
- **Quadros de Stickers (Boards):** CRUD completo para gerenciar múltiplos quadros (criar, editar nome e tema, excluir quadros customizados), com quadro padrão "Geral" protegido contra exclusão e contador dinâmico de stickers.
- **Mural Full-Width:** layout responsivo que aproveita 100% da área útil da janela (em vez de ficar restrito a uma coluna de lista estreita), distribuindo as notas adesivas em múltiplas colunas automáticas (`minmax(280px, 1fr)`).
- **CRUD e Edição Inline de Stickers:** notas de texto simples com título (até 120 caracteres) e corpo (até 5.000 caracteres), criação rápida por botão ou atalho e salvamento automático contínuo com debounce de 400ms e flush imediato no blur.
- **Fixação no topo (Pin):** destaque visual dourado e prioridade de ordenação no banco SQLite para notas adesivas fixadas.
- **Paleta de 8 cores pastel:** amarelo, laranja, rosa, roxo, azul, turquesa, verde e cinza neutro, com contraste calibrado e suporte automático a temas claro e escuro.
- **Movimentação fluida (Drag & Drop):** reordenação de cards no mural com posicionamento fracionário no SQLite, capacidade de soltar na área livre do canvas para enviar ao fim do quadro, e arraste de notas diretamente sobre outros quadros na barra lateral para transferência imediata entre quadros.
- **Ícones delicados na barra lateral:** componente `DelicateStickerIcon` desenhado com proporção elegante de 14px e traço fino de 1.6px, perfeitamente integrado à hierarquia visual de pastas e etiquetas.
- **Auditoria de Compliance de Stickers:** rotina `ensureStickerCompliance` que garante integridade do quadro padrão, normalização de cores e reparenting automático de stickers órfãos.
- **Migração de banco `0010_stickers.sql`:** tabelas `sticker_boards` e `stickers` criadas com suporte nativo a soft-delete e colunas preparadas para futura sincronização na nuvem (`updated_at`, `deleted_at`, `sync_state`).

### Tests

- `TestStickerBoardsAndStickersCRUD` cobrindo o ciclo de vida completo de quadros (criação, edição, unicidade de nomes, proteção do quadro padrão) e stickers (criação, reordenação por ponto médio, fixação, soft-delete em cascata e reparenting).

## [v1.3.0] - 2026-10-06

### Added

- **Página de Recursos:** página separada com roteamento no site, baseada na documentação do produto.
- **Exportação com diálogo nativo:** ao exportar notas (Markdown, HTML, TXT), o sistema abre a caixa de diálogo para escolher o local de salvamento, em vez de gravar direto em Downloads.
- **Pacotes Linux (.AppImage e .deb):** workflow de release atualizado para empacotar e publicar `Magnetares-Notes-Linux-x64.AppImage` (universal) e `Magnetares-Notes-Linux-x64.deb` (Debian/Ubuntu/Mint/Pop!_OS), além do `.tar.gz` portátil.
- **Seletor de formatos de download no site:** landing page e páginas institucionais com seletor interativo de pacotes Linux e deploy automatizado no GitHub Pages ao concluir releases.
- **Indicador de Nuvem animado:** ícone de nuvem na barra lateral exibe o estado da nuvem ativa, anima durante a sincronização e informa o tempo até a próxima sincronização automática. A interface passa a usar apenas "Nuvem", sem citar o provedor. Hoje a sincronização é suportada via Turso; em breve, mais opções de nuvem.
- **Botão "voltar ao topo":** atalho exibido ao rolar listas e conteúdo para baixo.
- **Sincronização de etiquetas e ícones:** catálogo de etiquetas (nome e ícone) sincronizado entre computadores, com pull LWW.

### Improved

- **Árvore de pastas:** recuo excessivo removido; pastas raiz alinhadas como as etiquetas e subpastas com indentação progressiva correta.
- **Salvamento antes do sync:** a sincronização agora aguarda também as gravações em andamento (`saveQueues`), não apenas timers e pendências.
- **Renomear/excluir etiqueta:** notas vinculadas são marcadas como pendentes para que a nova lista de etiquetas seja enviada à nuvem; a lista de notas é recarregada na interface.
- **Last-Write-Wins em etiquetas e pastas:** o pull remoto não sobrescreve mais registros locais com `updated_at` igual ou mais recente, mesmo já marcados como `clean` após o push.

### Fixed

- Sincronização automática (ex.: a cada 5 minutos) baixava a versão antiga da nuvem após renomear etiqueta, renomear nota e alterar conteúdo, exigindo sincronização manual prévia.
- Reversão do nome de etiqueta pelo estado desatualizado do editor ao editar a nota logo após renomear a etiqueta.
- Sobrescrita de notas locais limpas por snapshots remotos mais antigos em `applyRemoteNote`.

### Tests

- `TestTagRenameAndNoteEditPropagateDuringSync` cobrindo renomear etiqueta, renomear nota, editar conteúdo e sincronizar.

## [v1.2.0] - 2026-09-28

### Added

- **Editor Tiptap ampliado:** hyperlinks, blocos de código com syntax highlighting e seletor de linguagem para texto simples, JavaScript, TypeScript, Go, Python, JSON, HTML, CSS e Markdown.
- **Tabelas:** exclusão de linhas e colunas, além da exclusão da tabela inteira.
- **CRUD de etiquetas:** criação, edição, exclusão, contagem por nota e seis ícones personalizáveis.
- **Sincronização automática:** frequência configurável de 5, 15, 30 ou 60 minutos, com opção de desativar.
- **Resolução visual de conflitos:** versão local, versão da nuvem ou mesclagem das duas versões em uma única nota.
- **Laboratório de integração:** simulação documentada de cinco computadores em `tests/`, usando a API real e um Turso fake local.

### Improved

- **Integridade de sincronização:** transações remotas, precondição de revisão, `mutationId` idempotente e snapshots históricos por cursor.
- **Convergência por conteúdo:** revisões diferentes com conteúdo semanticamente igual não abrem conflito nem duplicam a nota.
- **Autosave:** sincronização aguarda filas e timers locais; o editor é remontado ao trocar de nota para impedir vazamento de conteúdo.
- **Pastas via API:** tombstones e ordenação por `updated_at` respeitam Last-Write-Wins.
- **Recuperação:** snapshots remotos permitem restaurar uma nota corrompida com backup local antes da nova revisão.

### Fixed

- Sobrescrita silenciosa de notas locais em conflito.
- Aplicação de revisões remotas antigas.
- Perda de conteúdo causada pela reutilização do editor entre notas.
- Remoção indevida de etiquetas criadas manualmente sem notas associadas.

### Tests

- Suíte Go cobrindo conflitos, snapshots, mesclagem, revisões antigas e CRUD de etiquetas.
- `tests/TestFiveComputersConcurrentEdits` cobrindo uma aceitação, quatro conflitos, retry idempotente e resolução posterior.

## [v1.1.0] - 2026-09-25

### Added

- **Personalização de Pastas (Cores e Ícones):**
  - Modal de criação de pasta com seletor interativo de 8 cores (paletas Tailwind/HSL) e 8 ícones (Pasta, Projeto, Estudo, Código, Trabalho, Pessoal, Estrela, Arquivo).
  - Modal de edição de pasta para alterar nome, cor e ícone de qualquer pasta existente (incluindo pastas legadas).
  - Suporte completo no backend SQLite e sincronização com Turso para os metadados de cor e ícone.

- **Motor de Compliance e Integridade Local (`compliance.go`):**
  - Ferramenta de auditoria e autorreparo de banco de dados no menu de Preferências.
  - Limpeza automática de registros falsos em `note_conflicts` provenientes de migrações ou revisões inconsistentes (`server_revision = 0`).
  - Recálculo de contagem de checklists e reparo de timestamps inválidos.
  - Relatório visual de integridade com detalhes de todas as correções aplicadas.

### Improved

- **UX na Barra Lateral & Etiquetas Longas:**
  - Correção de layout CSS na lista de etiquetas da barra lateral, evitando que hashtags `#` sejam ocultadas ou cortadas em nomes de etiquetas extensos.

- **Exclusão Segura de Notas:**
  - Alerta de confirmação ao excluir notas com aviso transparente de que as notas serão movidas para a pasta padrão (*Default*) e enviadas para a Lixeira local.

### Fixed

- **Sincronização na Nuvem Turso/libSQL:**
  - Correção da regra de resolução de conflitos na sincronização incremental quando a nota não existe no servidor remoto (`found = false`). Notas locais com `server_revision > 0` são enviadas diretamente em vez de gerar conflito falso com payload vazio.
  - Inserções diretas de notas sem histórico no Turso agora mantêm o banco local 100% em sincronia (`sync_state = 'clean'`).

- **Qualidade de Código Go:**
  - Adicionadas verificações rigorosas de `rows.Err()` e liberação explícita de recursos (`defer rows.Close()`) em todas as iterações de banco em `compliance.go` e `sync.go`.

## [v1.0.0] - 2026-09-24

### Added

- **Interface macOS & Responsividade:**
  - Barra de título nativa com botões "Traffic Lights" estilo macOS (Fechar, Minimizar, Maximizar/Restaurar).
  - Suporte a arrastar janela (`--wails-draggable: drag`).
  - Layout de 3 painéis com editor responsivo sem margens excessivas ao ocultar a barra lateral.
  - Barra de rolagem discreta e fina à direita extrema no estilo macOS.
  - Tema Claro, Tema Escuro (Dark Mode) e detecção de tema do Sistema com atalho nas Preferências.

- **Armazenamento Local & Primeira Execução:**
  - Banco de dados SQLite local de alta performance com journal WAL ativado em `%LOCALAPPDATA%\Magnetares Notes\magnetares.db` (Windows) e `~/.config/Magnetares Notes/magnetares.db` (Linux/macOS).
  - Migrações de esquema incrementais e automáticas no diretório de dados locais.
  - Suporte a escolha/visualização do caminho do banco de dados local nas Preferências na primeira execução.

- **Editor Rich Text & Ferramentas:**
  - Editor estruturado com Tiptap (Títulos, Subtítulos, Corpo, Negrito, Itálico, Destaque Amarelo, Citações).
  - Checklists interativas com progresso/contagem de itens concluídos.
  - Tabelas redimensionáveis N×M com controles contextuais para adicionar/remover linhas e colunas.
  - Avaliador matemático inline (`mathjs`) seguro para cálculo de expressões diretamente na nota.

- **Organização & Pastas Inteligentes:**
  - Pastas e subpastas hierárquicas com proteção contra ciclos e exclusão restrita de pastas com conteúdo.
  - Fixação de notas (`pinnedAt`) no topo da lista.
  - Etiquetas (`#trabalho`, `#ideias`) com chips no editor e busca dedicada.
  - Pastas Inteligentes por regras automáticas: etiqueta, período de data (hoje, 7 dias, 30 dias) e estado do checklist.
  - Lixeira de notas apagadas recentemente com restauração e visualização em modo somente leitura.

- **Importação, Exportação e Impressão:**
  - Exportação de notas para Markdown (`.md`), HTML (`.html`) e Texto Puro (`.txt`).
  - Importação de arquivos `.md` e `.txt` do computador diretamente para o banco SQLite.
  - Impressão nativa (`window.print()`) com estilos `@media print` otimizados (sem barras de ferramentas/painéis).

- **Sincronização na Nuvem (Turso / libSQL):**
  - Integração com API Go (`apps/api`) conectada à nuvem Turso/libSQL via HTTP pipeline.
  - Sincronização incremental beta de notas e exclusões com outbox local, cursor remoto, revisão e detecção de conflito.
  - Preferências offline-first: URL e token do Turso opcionais, token salvo no cofre do sistema e primeiro sync para popular novos computadores.

- **Automação de CI & Release:**
  - Workflow do GitHub Actions (`release.yml`) para compilação multiplataforma automatizada (Windows `.exe`, Linux `AppImage/binary`, macOS `.app.zip`).
