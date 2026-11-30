# Rich Editor, Templates & Science

The Magnetares Notes editor is built on **Tiptap / ProseMirror** and enhanced with specialized academic, scientific, and productivity blocks.

## 1. Formatting & Slash Commands

Format text using the top toolbar, Markdown shortcuts (`# `, `**bold**`, `` `code` ``, `- `), or the interactive block menu:

- **Headings (`H1`–`H3`)** with automatic structure for PDF/DOCX export.
- **Tables** with dynamic row/column insertion and alignment.
- **Callout Boxes** (Info, Tip, Warning, Important) to highlight key takeaways.
- **Toggle Blocks (Active Recall):** Collapse questions and answers so you can quiz yourself during study sessions.
- **Inline Calculations:** Write simple expressions directly inside notes and evaluate results automatically.

## 2. 26-Template Gallery

Avoid starting from a blank page. Click **Templates** in the editor or new-note menu to browse **26 ready-to-use templates** across categories:

- **Academic & Study:** Cornell Notes, Literature Review, Class Summary, Exam Study Guide, Lab Report.
- **Engineering & Tech:** Architecture Decision Record (ADR), Bug Investigation, Sprint Planning, API Specification.
- **Personal & Productivity:** Weekly Review, Meeting Minutes, Project Brief, Decision Matrix, Daily Journal.

> [!TIP]
> You can insert a template into an empty note or append it to an existing document—all headings, callouts, tables, and checklists remain fully editable.

## 3. Mathematics with KaTeX & Chemistry with mhchem

Magnetares Notes includes native **KaTeX** rendering for fast, crisp mathematical typography offline:

- **Inline Math:** Insert formulas right inside a paragraph, such as `$E = mc^2$` or `$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$`.
- **Block Equations:** Display multi-line matrices, integrals, and proofs centered on their own line.
- **Chemistry (`mhchem`):** Write balanced reactions and isotopes using `\ce{2H2 + O2 -> 2H2O}` or `\ce{CO2 + H2O <=> H2CO3}`.

> [!IMPORTANT]
> Starting in **v2.2.0**, all KaTeX blocks enforce hardened rendering (`trust: false`, `maxExpand: 1000`) to prevent malicious macro expansion or unsafe HTML injection while keeping full LaTeX/mhchem compatibility.

## 4. Diagrams with Mermaid.js

Create visual diagrams directly from text using **Mermaid.js** blocks:

```mermaid
flowchart LR
    A[Raw Notes] --> B[Wiki Links]
    B --> C[My Connections Graph]
    C --> D[Structured Knowledge]
```

Supported diagram types include **Flowcharts**, **Sequence Diagrams**, **Class Diagrams**, **State Diagrams**, **Entity-Relationship (ER) Diagrams**, and **Gantt Charts**.
