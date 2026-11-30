# Export, Cloud Sync, Backup & Security

Magnetares Notes puts you in full control of your data—from publishing formatted documents to syncing safely across devices.

## 1. Document Export (PDF, DOCX, Markdown & HTML)

Export any note from the editor toolbar or export menu:

| Format | Best For | Key Features |
| :--- | :--- | :--- |
| **PDF** | Academic papers, handouts, printing | Clean typography, KaTeX math rendering, Mermaid diagrams, and optional ABNT-style margins. |
| **DOCX (Word)** | Collaboration & institutional submissions | Editable headings, lists, tables, and formatted paragraphs. |
| **Markdown (`.md`)** | Git repositories, static blogs, portability | Standard plain-text Markdown with zero vendor lock-in. |
| **HTML** | Web publishing & standalone sharing | Self-contained clean HTML document. |

## 2. Optional Cloud Sync (Turso LibSQL)

By default, Magnetares Notes works **100% offline**. If you want to synchronize your workspace across multiple computers, you can configure your own **Turso LibSQL** database:

1. Open **Settings → Cloud Sync**.
2. Enter your personal Turso **Database URL** (`libsql://...`) and **Auth Token**.
3. Run a test connection and enable synchronization.

> [!IMPORTANT]
> **Conflict Resolution:** If the same note was edited offline on two machines, Magnetares detects the divergence and opens the interactive **Conflict Dialog** so you can compare versions and choose which one to keep—never silently overwriting your work.

## 3. Local Backups & Portability

Keep regular copies of your knowledge base:

- **One-Click Backup:** Export a snapshot of your SQLite database from **Settings → Backup & Restore**.
- **Portable Mode:** Copy your entire portable folder (including `magnetares.db`) to an encrypted USB drive or external disk.

## 4. Security Hardening (v2.2.0)

Version **2.2.0** introduces a dedicated security hardening pass across the desktop frontend and documentation portal:

- **Hardened KaTeX Rendering:** Every math formula in the editor, toggles, and HTML exports enforces `trust: false`, `strict: "ignore"`, and `maxExpand: 1000`, blocking unsafe `\href`/`\htmlClass` payloads and macro-expansion DoS attacks.
- **Strict External URL Validation:** All external links opened from the app are validated to allow only `http:` and `https:` protocols, blocking `javascript:`, `file:`, and arbitrary OS URI schemes.
- **Safe Window Opening:** Fallback browser tabs apply `encodeURIComponent` and `noopener,noreferrer` isolation.
- **Prototype-Pollution Guards:** The zero-dependency i18n engine blocks dangerous property keys (`__proto__`, `constructor`, `prototype`) during dynamic key lookup.
- **Sanitized Web Portal:** Download links enforce `https:` validation and interactive documentation sanitizes rendered Markdown via DOMPurify.
