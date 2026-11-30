# My Connections Graph & Idea Flows

Magnetares Notes transforms isolated documents into a connected personal knowledge base using bidirectional links and visual mind maps.

![My Connections Interactive Graph](../assets/screenshots/minhas-conexoes-grafo.jpg)

## 1. Linking Notes with `[[Note]]`

Type `[[` anywhere in the editor to open the live note autocomplete menu:

1. Search for any existing note title and press **Enter** to insert a clickable link chip.
2. Click any `[[Note]]` chip to jump directly to the linked document.
3. Open the **Linked Items** side panel to inspect:
   - **Outgoing Links:** Notes referenced by the current document.
   - **Backlinks (Incoming Links):** Every note that points back to the current document.
   - **Related Tasks & Idea Flows:** Visual items linked to the active note.

> [!TIP]
> Use `[[Note]]` links to connect lecture notes to concepts, meeting minutes to project specs, or research papers to your thesis outline.

## 2. Exploring the My Connections Graph

Open **My Connections** from the sidebar to visualize your entire workspace as an interactive force-directed graph:

- **Zoom & Pan:** Navigate smoothly across hundreds of connected notes.
- **Search & Filter:** Highlight specific notebooks, tags, or isolated orphan notes.
- **Click to Open:** Select any node to preview its connections or jump straight into the editor.
- **Hub Discovery:** Larger nodes highlight central concepts with the highest number of backlinks.

## 3. Idea Flows (Visual Mind Maps)

When linear text is not enough, switch to **Idea Flows** to map concepts spatially on an infinite canvas:

- **Nodes & Branches:** Double-click or use the toolbar to add root concepts, child branches, and color-coded cards.
- **Drag & Connect:** Link any two nodes with labeled edges to represent cause-and-effect, workflows, or hierarchies.
- **Link to Notes:** Attach existing Magnetares notes directly to canvas nodes so clicking a mind map node opens the full reference document.
- **Zoom Controls & Fit-to-Screen:** Quickly re-center large diagrams during brainstorming or presentations.

> [!NOTE]
> Every Idea Flow is persisted in your local SQLite database and can be backed up or synced alongside your notes.
