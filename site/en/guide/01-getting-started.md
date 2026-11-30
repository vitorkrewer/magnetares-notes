# Getting Started with Magnetares Notes

**Magnetares Notes** is a **100% local-first** desktop note-taking and personal knowledge management (PKM) workspace built with **Go (Wails)**, **React**, and **SQLite**. Your notes, tasks, code snippets, and mind maps live directly on your computer—fast, private, and available offline without mandatory accounts or subscriptions.

![Magnetares Notes Main Editor](../assets/screenshots/editor.png)

## 1. Installation Options

Download the latest release from the [Official Releases Page](https://github.com/vitorkrewer/magnetares-notes/releases/latest):

| Platform | Package | Recommended For |
| :--- | :--- | :--- |
| **Windows 10 / 11** | `MagnetaresNotes-Setup-x64.exe` | Standard desktop installation with Start Menu shortcuts and automatic updates. |
| **Windows Portable** | `MagnetaresNotes-Portable-x64.zip` | USB flash drives, lab/office PCs without admin rights, or isolated workspaces. |
| **Linux** | `.AppImage` / `.deb` | Ubuntu, Debian, Fedora, Arch, and other modern desktop distributions. |
| **macOS** | `.dmg` / `.app` | Apple Silicon and Intel Macs. |

> [!TIP]
> **Portable USB Edition:** Unzip the portable package into any folder or USB drive. Magnetares detects the local `magnetares.db` file next to the executable and keeps your entire database, attachments, and preferences self-contained.

## 2. Local-First SQLite Architecture

Unlike cloud-only note apps that lock your data behind proprietary servers:

- **Single SQLite Database:** Every note, notebook, folder, tag, task list, sticker, and Idea Flow is stored locally in SQLite with ACID transactions.
- **Zero Telemetry:** No tracking pixels, analytics beacons, or background data harvesting.
- **Instant Startup & Search:** Full-text filtering and workspace navigation run natively in Go with sub-millisecond responsiveness.

## 3. Switching Languages (New in v2.2.0)

Starting in **v2.2.0**, Magnetares Notes ships with native **Portuguese (Brazil)** and **English** interface support inside the desktop app:

1. Open **Settings** (gear icon in the bottom-left sidebar).
2. Under **Language / Idioma**, choose **Português (Brasil)** or **English**.
3. The entire interface—sidebar, toolbar, linked items panel, dialogs, graph controls, and template gallery—updates immediately without restarting the app.

> [!NOTE]
> Your language preference is saved locally and restored automatically every time you launch Magnetares Notes.

## 4. Organizing Your Workspace

Magnetares gives you a flexible hierarchy tailored for academic research, software engineering, and personal planning:

- **Notebooks & Folders:** Group notes by course, project, or client.
- **Tags & Favorites:** Star frequently accessed notes and filter by color-coded tags.
- **Document Types:** Create **Rich Notes**, **Code Notes (Monaco)**, **Task Lists**, or **Idea Flows (Mind Maps)** right from the sidebar or toolbar.
