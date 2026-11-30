# Idiomas, Internacionalização e Segurança (v2.2.0)

A versão **v2.2.0** marca a abertura internacional do **Magnetares Notes** — trazendo suporte multilíngue completo no aplicativo desktop, portal oficial em três idiomas e um ciclo dedicado de endurecimento de segurança (*hardening*).

> [!IMPORTANT]
> A troca de idioma no aplicativo desktop é instantânea, sem necessidade de reiniciar o programa, e funciona **100% offline** com carregamento sob demanda do pacote de tradução.

---

## 1. Como alterar o idioma no Aplicativo Desktop

1. Clique no ícone de **Configurações (engrenagem)** no rodapé esquerdo da barra lateral.
2. Na aba **Geral**, localize a seção **Idioma / Language**.
3. Escolha entre **Português (Brasil)** e **English** (com suporte a **Español** previsto no ciclo seguinte).
4. Toda a interface — barra lateral, editor rico, barra de formatação, painel lateral de vínculos, grafo **Minhas Conexões**, **Fluxo de Ideias**, **Listas & Tarefas**, **Stickers**, **Modo Foco**, galeria de templates e diálogos — é atualizada imediatamente.

### Formatação Regional Automática
- **Datas e horários:** o aplicativo utiliza `Intl.DateTimeFormat` respeitando o idioma selecionado (ex.: `30 de nov.` em português ou `Nov 30` em inglês).
- **Placeholders de templates:** ao aplicar modelos da Galeria de Templates, o motor reconhece automaticamente tanto `{{hoje}}` quanto `{{today}}` e `{{hoy}}`, além de `{{mes_ano}}` e `{{month_year}}`.

---

## 2. Portal Oficial e Guia de Uso Multilíngues

O site oficial (`magnetaresnotes.com.br`) agora oferece navegação completa em três idiomas através do seletor **PT | EN | ES** no cabeçalho:

- **Português (Brasil):** página inicial, recursos, galeria de screenshots, ajuda/FAQ, guia de uso completo, blog e releases.
- **English (`/en/`):** página inicial, *Features*, *Screenshots Gallery*, *Help & FAQ* e *User Guide* (`/en/guide.html`).
- **Español (`/es/`):** página inicial, *Funciones*, *Galería de Capturas*, *Ayuda y FAQ* y *Guía de Uso* (`/es/guia.html`).

---

## 3. Ciclo de Segurança da v2.2.0 (*Security Hardening*)

Em paralelo à internacionalização, a v2.2.0 passou por auditoria completa de superfície de ataque no frontend e no portal:

- **Proteção contra *Prototype Pollution* no motor i18n:** chaves reservadas (`__proto__`, `prototype`, `constructor`) são bloqueadas explicitamente e todas as buscas utilizam `Object.prototype.hasOwnProperty.call`.
- **KaTeX endurecido:** todas as chamadas `katex.renderToString` (no editor, nos blocos expansíveis e nas exportações HTML) agora aplicam `trust: false`, `strict: "ignore"` e `maxExpand: 1000`, bloqueando injeção de comandos como `\href{javascript:...}` e negação de serviço por expansão infinita de macros.
- **Validação estrita de links externos:** funções de abertura externa no aplicativo aceitam exclusivamente protocolos `http:` e `https:`, enquanto o portal valida exclusivamente `https:` para links de download vindos da API do GitHub.
- **Proteção contra *tabnabbing* e injeção de query:** fallbacks de `window.open` aplicam `encodeURIComponent(...)` e `noopener,noreferrer`.
- **Sandbox isolado para protótipos:** o `<iframe>` de pré-visualização HTML mantém `sandbox="allow-scripts allow-modals allow-forms"` sem `allow-same-origin` e sanitização via `DOMPurify` para Markdown e SVGs do Mermaid.js.

> [!TIP]
> Todas as verificações de tipo (`tsc --noEmit`), build de produção (`vite build`) e a suíte completa de testes do backend Go (`go test .`) são executadas e validadas a cada ciclo antes da publicação.
