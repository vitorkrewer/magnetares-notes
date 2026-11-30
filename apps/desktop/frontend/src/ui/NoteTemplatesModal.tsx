import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { JSONContent } from "@tiptap/react";
import {
  BookOpen,
  Brain,
  Briefcase,
  Calculator,
  Calendar,
  Check,
  CheckSquare,
  Clapperboard,
  ClipboardList,
  Compass,
  Cpu,
  FilePlus2,
  FileText,
  FlaskConical,
  Gavel,
  GraduationCap,
  Handshake,
  Hash,
  HeartPulse,
  HelpCircle,
  Kanban,
  Layers,
  LayoutTemplate,
  MessageSquare,
  Plus,
  Presentation,
  Rocket,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Sun,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { CustomSelect } from "./CustomSelect";
import {
  BUILTIN_NOTE_TEMPLATES,
  TEMPLATE_CATEGORIES,
  TEMPLATE_CATEGORY_LABELS,
  interpolateTemplatePlaceholders,
  parseTipTapDoc,
} from "./noteTemplates";
import type { Note, NoteTemplateCategory, NoteTemplateRecord } from "./types";
import { useI18n } from "../i18n";

export type TemplateApplyMode = "replace" | "append" | "new-note";

type NoteTemplatesModalProps = {
  open: boolean;
  activeNote: Note | null;
  activeNoteHasContent: boolean;
  customTemplates: NoteTemplateRecord[];
  onClose: () => void;
  onApplyTemplate: (
    template: NoteTemplateRecord,
    mode: TemplateApplyMode,
    applyTags: boolean
  ) => void;
  onSaveCustomTemplate: (input: {
    name: string;
    description: string;
    category: NoteTemplateCategory;
    defaultTitle: string;
    body: string;
    tags: string[];
  }) => Promise<NoteTemplateRecord | null>;
  onDeleteCustomTemplate: (id: string) => Promise<void>;
};

export function renderTemplateIcon(iconName: string, size = 16) {
  switch (iconName) {
    case "layout-template":
      return <LayoutTemplate size={size} aria-hidden="true" />;
    case "users":
      return <Users size={size} aria-hidden="true" />;
    case "message-square":
      return <MessageSquare size={size} aria-hidden="true" />;
    case "scale":
      return <Scale size={size} aria-hidden="true" />;
    case "layers":
      return <Layers size={size} aria-hidden="true" />;
    case "compass":
      return <Compass size={size} aria-hidden="true" />;
    case "kanban":
      return <Kanban size={size} aria-hidden="true" />;
    case "clipboard-list":
      return <ClipboardList size={size} aria-hidden="true" />;
    case "rocket":
      return <Rocket size={size} aria-hidden="true" />;
    case "shield-alert":
      return <ShieldAlert size={size} aria-hidden="true" />;
    case "stethoscope":
      return <Stethoscope size={size} aria-hidden="true" />;
    case "heart-pulse":
      return <HeartPulse size={size} aria-hidden="true" />;
    case "brain":
      return <Brain size={size} aria-hidden="true" />;
    case "flask-conical":
      return <FlaskConical size={size} aria-hidden="true" />;
    case "calculator":
      return <Calculator size={size} aria-hidden="true" />;
    case "cpu":
      return <Cpu size={size} aria-hidden="true" />;
    case "gavel":
      return <Gavel size={size} aria-hidden="true" />;
    case "trending-up":
      return <TrendingUp size={size} aria-hidden="true" />;
    case "handshake":
      return <Handshake size={size} aria-hidden="true" />;
    case "presentation":
      return <Presentation size={size} aria-hidden="true" />;
    case "help-circle":
      return <HelpCircle size={size} aria-hidden="true" />;
    case "clapperboard":
      return <Clapperboard size={size} aria-hidden="true" />;
    case "user-check":
      return <UserCheck size={size} aria-hidden="true" />;
    case "graduation-cap":
      return <GraduationCap size={size} aria-hidden="true" />;
    case "book-open":
      return <BookOpen size={size} aria-hidden="true" />;
    case "sun":
      return <Sun size={size} aria-hidden="true" />;
    case "calendar":
      return <Calendar size={size} aria-hidden="true" />;
    case "briefcase":
      return <Briefcase size={size} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles size={size} aria-hidden="true" />;
    default:
      return <FileText size={size} aria-hidden="true" />;
  }
}

function renderInlineText(nodes?: JSONContent[]): string {
  if (!Array.isArray(nodes)) return "";
  return nodes
    .map((n) => {
      if (typeof n.text === "string") return interpolateTemplatePlaceholders(n.text);
      if (n.type === "mathInline") return `$${n.attrs?.latex || ""}$`;
      if (n.type === "noteLink") return `[[${n.attrs?.title || "Nota"}]]`;
      if (Array.isArray(n.content)) return renderInlineText(n.content);
      return "";
    })
    .join("");
}

function TemplateDocPreview({ body }: { body: string }) {
  const nodes = useMemo(() => {
    const parsed = parseTipTapDoc(body);
    return Array.isArray(parsed.content) ? parsed.content : [];
  }, [body]);

  if (nodes.length === 0) {
    return <p className="tpl-preview-empty">Template sem conteúdo estruturado.</p>;
  }

  return (
    <div className="tpl-preview-doc">
      {nodes.map((node, index) => {
        switch (node.type) {
          case "heading": {
            const level = Number(node.attrs?.level || 1);
            const text = renderInlineText(node.content);
            return level === 1 ? (
              <h4 key={index} className="tpl-prev-h1">
                {text}
              </h4>
            ) : (
              <h5 key={index} className="tpl-prev-h2">
                {text}
              </h5>
            );
          }
          case "paragraph": {
            const text = renderInlineText(node.content);
            if (!text.trim()) return null;
            return (
              <p key={index} className="tpl-prev-p">
                {text}
              </p>
            );
          }
          case "callout": {
            const cType = String(node.attrs?.type || "info");
            const text = (node.content || []).map((c) => renderInlineText(c.content)).join(" ");
            return (
              <div key={index} className={`tpl-prev-callout is-${cType}`}>
                <span>{text}</span>
              </div>
            );
          }
          case "blockquote": {
            const text = (node.content || []).map((c) => renderInlineText(c.content)).join(" ");
            return (
              <blockquote key={index} className="tpl-prev-quote">
                {text}
              </blockquote>
            );
          }
          case "bulletList":
          case "orderedList": {
            const items = node.content || [];
            return (
              <ul key={index} className={`tpl-prev-list ${node.type === "orderedList" ? "is-ordered" : ""}`}>
                {items.slice(0, 4).map((item, idx) => (
                  <li key={idx}>
                    {(item.content || []).map((c) => renderInlineText(c.content)).join(" ")}
                  </li>
                ))}
              </ul>
            );
          }
          case "taskList": {
            const items = node.content || [];
            return (
              <div key={index} className="tpl-prev-tasks">
                {items.slice(0, 4).map((item, idx) => (
                  <div key={idx} className="tpl-prev-task-row">
                    <CheckSquare size={12} aria-hidden="true" />
                    <span>
                      {(item.content || []).map((c) => renderInlineText(c.content)).join(" ")}
                    </span>
                  </div>
                ))}
              </div>
            );
          }
          case "table": {
            const rows = node.content || [];
            return (
              <div key={index} className="tpl-prev-table-wrap">
                <table className="tpl-prev-table">
                  <tbody>
                    {rows.slice(0, 4).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {(row.content || []).map((cell, cIdx) => {
                          const cellText = (cell.content || [])
                            .map((c) => renderInlineText(c.content))
                            .join(" ");
                          return rIdx === 0 ? (
                            <th key={cIdx}>{cellText}</th>
                          ) : (
                            <td key={cIdx}>{cellText}</td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          case "toggle": {
            const title = interpolateTemplatePlaceholders(String(node.attrs?.title || "Bloco expansível"));
            return (
              <div key={index} className="tpl-prev-toggle">
                <span className="tpl-prev-toggle-caret">▸</span>
                <span>{title}</span>
              </div>
            );
          }
          case "mermaid": {
            const caption = String(node.attrs?.caption || "Diagrama Mermaid");
            return (
              <div key={index} className="tpl-prev-special">
                <strong>Diagrama Mermaid</strong>
                <span>{caption}</span>
              </div>
            );
          }
          case "mathBlock": {
            const latex = String(node.attrs?.latex || "");
            return (
              <div key={index} className="tpl-prev-special">
                <strong>Fórmula KaTeX</strong>
                <code>{latex}</code>
              </div>
            );
          }
          default:
            return null;
        }
      })}
    </div>
  );
}

export function NoteTemplatesModal({
  open,
  activeNote,
  activeNoteHasContent,
  customTemplates,
  onClose,
  onApplyTemplate,
  onSaveCustomTemplate,
  onDeleteCustomTemplate,
}: NoteTemplatesModalProps) {
  const { t } = useI18n();
  const [category, setCategory] = useState<"all" | NoteTemplateCategory>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(BUILTIN_NOTE_TEMPLATES[0].id);
  const [applyTags, setApplyTags] = useState(true);
  const [createMode, setCreateMode] = useState(false);

  // Formulário "Salvar nota atual como template"
  const [tplName, setTplName] = useState("");
  const [tplDescription, setTplDescription] = useState("");
  const [tplCategory, setTplCategory] = useState<NoteTemplateCategory>("corporate");
  const [tplDefaultTitle, setTplDefaultTitle] = useState("");
  const [tplSaving, setTplSaving] = useState(false);
  const [tplError, setTplError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const allTemplates = useMemo(
    () => [
      ...customTemplates.map((t) => ({ ...t, builtIn: false })),
      ...BUILTIN_NOTE_TEMPLATES,
    ],
    [customTemplates]
  );

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return allTemplates.filter((tpl) => {
      if (category === "custom") {
        if (tpl.builtIn) return false;
      } else if (category !== "all" && tpl.category !== category) {
        return false;
      }
      if (!q) return true;
      return (
        tpl.name.toLocaleLowerCase().includes(q) ||
        tpl.description.toLocaleLowerCase().includes(q) ||
        (tpl.tags || []).some((t) => t.toLocaleLowerCase().includes(q)) ||
        (TEMPLATE_CATEGORY_LABELS[tpl.category] || "").toLocaleLowerCase().includes(q)
      );
    });
  }, [allTemplates, category, search]);

  const selectedTemplate = useMemo(
    () =>
      filteredTemplates.find((t) => t.id === selectedId) ||
      filteredTemplates[0] ||
      null,
    [filteredTemplates, selectedId]
  );

  const activeCategoryMeta = useMemo(
    () => TEMPLATE_CATEGORIES.find((c) => c.id === category) || TEMPLATE_CATEGORIES[0],
    [category]
  );

  useEffect(() => {
    if (!open) return;
    setCreateMode(false);
    setTplError("");
    setConfirmDeleteId(null);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const openSaveCurrentForm = () => {
    if (!activeNote) return;
    setTplName(activeNote.title?.trim() ? t("templates.modal.defaultNamePrefix", { title: activeNote.title.trim() }) : "");
    setTplDefaultTitle(activeNote.title?.trim() || "");
    setTplDescription("");
    setTplCategory("corporate");
    setTplError("");
    setCreateMode(true);
  };

  const handleSaveTemplateSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeNote) return;
    if (!tplName.trim()) {
      setTplError(t("templates.modal.errNameRequired"));
      return;
    }
    setTplSaving(true);
    setTplError("");
    try {
      const saved = await onSaveCustomTemplate({
        name: tplName.trim(),
        description:
          tplDescription.trim() || t("templates.modal.defaultCustomDesc"),
        category: tplCategory,
        defaultTitle: tplDefaultTitle.trim() || tplName.trim(),
        body: activeNote.body || "",
        tags: activeNote.tags ?? [],
      });
      if (saved) {
        setCreateMode(false);
        setCategory("custom");
        setSelectedId(saved.id);
      }
    } catch (err) {
      setTplError(
        err instanceof Error ? err.message : t("templates.modal.errSave")
      );
    } finally {
      setTplSaving(false);
    }
  };

  if (!open) return null;

  const domainCategories = TEMPLATE_CATEGORIES.filter(
    (c) => c.id !== "all" && c.id !== "custom"
  );
  const allCatMeta = TEMPLATE_CATEGORIES.find((c) => c.id === "all")!;
  const customCatMeta = TEMPLATE_CATEGORIES.find((c) => c.id === "custom")!;

  return (
    <div
      className="dialog-backdrop templates-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="templates-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t("templates.modal.dialogAria")}
      >
        <header className="templates-modal-header">
          <div className="templates-modal-title-group">
            <div className="templates-modal-brand">
              <LayoutTemplate size={18} aria-hidden="true" />
            </div>
            <div>
              <h2>{t("templates.modal.title")}</h2>
              <p>
                {t("templates.modal.subtitle", { count: BUILTIN_NOTE_TEMPLATES.length })}
              </p>
            </div>
          </div>

          <div className="templates-modal-header-actions">
            {activeNote && activeNoteHasContent && !createMode && (
              <button
                type="button"
                className="templates-save-current-btn"
                onClick={openSaveCurrentForm}
                title={t("templates.modal.saveCurrentTitle")}
              >
                <Plus size={14} aria-hidden="true" />
                <span>{t("templates.modal.saveCurrentBtn")}</span>
              </button>
            )}
            <button
              type="button"
              className="icon-button"
              onClick={onClose}
              title={t("templates.modal.closeEsc")}
              aria-label={t("templates.modal.closeAria")}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        {createMode ? (
          <form className="templates-create-form" onSubmit={(e) => void handleSaveTemplateSubmit(e)}>
            <div className="templates-create-intro">
              <Sparkles size={16} aria-hidden="true" />
              <div>
                <strong>{t("templates.modal.createTitle")}</strong>
                <p>
                  {t("templates.modal.createDescPrefix")} <em>{t("templates.categories.custom")}</em>.
                </p>
              </div>
            </div>

            <div className="templates-form-grid">
              <label className="templates-form-field">
                <span>{t("templates.modal.nameLabel")}</span>
                <input
                  type="text"
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder={t("templates.modal.namePlaceholder")}
                  autoFocus
                />
              </label>

              <label className="templates-form-field">
                <span>{t("templates.modal.categoryLabel")}</span>
                <CustomSelect
                  value={tplCategory}
                  options={[
                    { value: "corporate", label: t("templates.categories.corporate") },
                    { value: "product", label: t("templates.categories.product") },
                    { value: "briefings", label: t("templates.categories.briefings") },
                    { value: "health", label: t("templates.categories.health") },
                    { value: "engineering", label: t("templates.categories.engineering") },
                    { value: "legal", label: t("templates.categories.legal") },
                    { value: "education", label: t("templates.categories.education") },
                    { value: "creative", label: t("templates.categories.creative") },
                    { value: "academic", label: t("templates.categories.academic") },
                    { value: "personal", label: t("templates.categories.personal") },
                    { value: "custom", label: t("templates.categories.custom") },
                  ]}
                  onChange={(val) => setTplCategory(val as NoteTemplateCategory)}
                  ariaLabel={t("templates.modal.categoryAria")}
                />
              </label>

              <label className="templates-form-field full">
                <span>{t("templates.modal.defaultTitleLabel")}</span>
                <input
                  type="text"
                  value={tplDefaultTitle}
                  onChange={(e) => setTplDefaultTitle(e.target.value)}
                  placeholder={t("templates.modal.defaultTitlePlaceholder")}
                />
              </label>

              <label className="templates-form-field full">
                <span>{t("templates.modal.descLabel")}</span>
                <input
                  type="text"
                  value={tplDescription}
                  onChange={(e) => setTplDescription(e.target.value)}
                  placeholder={t("templates.modal.descPlaceholder")}
                />
              </label>
            </div>

            {tplError && <p className="dialog-error">{tplError}</p>}

            <footer className="templates-create-footer">
              <button
                type="button"
                className="templates-btn-secondary"
                onClick={() => setCreateMode(false)}
                disabled={tplSaving}
              >
                {t("templates.modal.backToGallery")}
              </button>
              <button
                type="submit"
                className="templates-btn-primary"
                disabled={tplSaving}
              >
                <Check size={14} aria-hidden="true" />
                <span>{tplSaving ? t("common.saving") : t("templates.modal.saveTemplate")}</span>
              </button>
            </footer>
          </form>
        ) : (
          <div className="templates-body">
            {/* Coluna 1: Navegação vertical organizada por área do conhecimento */}
            <nav className="templates-sidebar-nav" aria-label={t("templates.modal.categoriesAria")}>
              <button
                type="button"
                className={`templates-nav-item ${category === "all" ? "active" : ""}`}
                onClick={() => setCategory("all")}
              >
                <span className="templates-nav-icon">
                  {renderTemplateIcon(allCatMeta.icon, 14)}
                </span>
                <span className="templates-nav-label">{t("templates.categories.all")}</span>
                <span className="templates-nav-count">{allTemplates.length}</span>
              </button>

              <div className="templates-nav-section-label">{t("templates.modal.knowledgeAreas")}</div>

              {domainCategories.map((cat) => {
                const count = allTemplates.filter((item) => item.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`templates-nav-item ${category === cat.id ? "active" : ""}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    <span className="templates-nav-icon">
                      {renderTemplateIcon(cat.icon, 14)}
                    </span>
                    <span className="templates-nav-label">
                      {t(`templates.categories.${cat.id}Short` as any)}
                    </span>
                    <span className="templates-nav-count">{count}</span>
                  </button>
                );
              })}

              <div className="templates-nav-section-label">{t("templates.modal.personalSection")}</div>

              <button
                type="button"
                className={`templates-nav-item ${category === "custom" ? "active" : ""}`}
                onClick={() => setCategory("custom")}
              >
                <span className="templates-nav-icon">
                  {renderTemplateIcon(customCatMeta.icon, 14)}
                </span>
                <span className="templates-nav-label">{t("templates.categories.custom")}</span>
                <span className="templates-nav-count">{customTemplates.length}</span>
              </button>
            </nav>

            {/* Coluna 2: Busca + Grade de Modelos */}
            <div className="templates-catalog-pane">
              <div className="templates-catalog-topbar">
                <div className="templates-search-box">
                  <Search size={14} aria-hidden="true" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("templates.modal.searchPlaceholder")}
                    aria-label={t("templates.modal.searchAria")}
                    autoFocus
                  />
                  {search && (
                    <button
                      type="button"
                      className="templates-search-clear"
                      onClick={() => setSearch("")}
                      aria-label={t("noteList.clearSearch")}
                    >
                      <X size={12} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="templates-catalog-heading">
                  <strong>{t(`templates.categories.${activeCategoryMeta.id}` as any)}</strong>
                  <span>
                    {filteredTemplates.length}{" "}
                    {filteredTemplates.length === 1 ? t("templates.modal.modelSingular") : t("templates.modal.modelPlural")}
                  </span>
                </div>
              </div>

              <div className="templates-grid-pane">
                {filteredTemplates.length === 0 ? (
                  <div className="templates-empty-state">
                    <LayoutTemplate size={28} aria-hidden="true" />
                    <strong>
                      {category === "custom"
                        ? t("templates.modal.emptyCustomTitle")
                        : t("templates.modal.emptyTitle")}
                    </strong>
                    <p>
                      {category === "custom"
                        ? t("templates.modal.emptyCustomDesc")
                        : t("templates.modal.emptyDesc")}
                    </p>
                  </div>
                ) : (
                  <div className="templates-grid">
                    {filteredTemplates.map((tpl) => {
                      const isSelected = selectedTemplate?.id === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          className={`template-card ${isSelected ? "selected" : ""}`}
                          onClick={() => {
                            setSelectedId(tpl.id);
                            setConfirmDeleteId(null);
                          }}
                          onDoubleClick={() => {
                            if (!activeNoteHasContent) {
                              onApplyTemplate(tpl, "replace", applyTags);
                            }
                          }}
                        >
                          <div className="template-card-top">
                            <span className={`template-card-icon cat-${tpl.category}`}>
                              {renderTemplateIcon(tpl.icon, 15)}
                            </span>
                            <span className="template-card-cat">
                              {tpl.builtIn
                                ? t(`templates.categories.${tpl.category}` as any) || TEMPLATE_CATEGORY_LABELS[tpl.category] || t("templates.modal.generalBadge")
                                : t("templates.modal.customBadge")}
                            </span>
                          </div>
                          <strong className="template-card-name">{tpl.name}</strong>
                          <p className="template-card-desc">{tpl.description}</p>
                          {tpl.features && tpl.features.length > 0 && (
                            <div className="template-card-features">
                              {tpl.features.map((feat) => (
                                <span key={feat} className="template-feature-chip">
                                  {feat}
                                </span>
                              ))}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Coluna 3: Pré-visualização Estruturada + Ações */}
            <aside className="templates-preview-pane" aria-label={t("templates.modal.previewAria")}>
              {selectedTemplate ? (
                <>
                  <div className="templates-preview-head">
                    <div className="templates-preview-title-row">
                      <span className={`template-card-icon cat-${selectedTemplate.category}`}>
                        {renderTemplateIcon(selectedTemplate.icon, 16)}
                      </span>
                      <div className="templates-preview-title-meta">
                        <h3>{selectedTemplate.name}</h3>
                        <span>
                          {t(`templates.categories.${selectedTemplate.category}` as any) || TEMPLATE_CATEGORY_LABELS[selectedTemplate.category] || t("templates.modal.customBadge")}
                        </span>
                      </div>
                      {!selectedTemplate.builtIn && (
                        confirmDeleteId === selectedTemplate.id ? (
                          <button
                            type="button"
                            className="templates-delete-confirm-btn"
                            onClick={() => {
                              void onDeleteCustomTemplate(selectedTemplate.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            {t("templates.modal.confirmDelete")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="icon-button danger-button"
                            onClick={() => setConfirmDeleteId(selectedTemplate.id)}
                            title={t("templates.modal.deleteCustomAria")}
                            aria-label={t("templates.modal.deleteCustomAria")}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        )
                      )}
                    </div>
                    <p className="templates-preview-desc">{selectedTemplate.description}</p>
                    {selectedTemplate.tags && selectedTemplate.tags.length > 0 && (
                      <div className="templates-preview-tags">
                        {selectedTemplate.tags.map((tag) => (
                          <span key={tag} className="templates-preview-tag">
                            <Hash size={10} aria-hidden="true" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="templates-preview-scroll">
                    <div className="templates-preview-paper">
                      <div className="templates-preview-doc-title">
                        {interpolateTemplatePlaceholders(
                          selectedTemplate.defaultTitle || selectedTemplate.name
                        )}
                      </div>
                      <TemplateDocPreview body={selectedTemplate.body} />
                    </div>
                  </div>

                  <footer className="templates-preview-footer">
                    {selectedTemplate.tags && selectedTemplate.tags.length > 0 && (
                      <label className="templates-apply-tags-check">
                        <input
                          type="checkbox"
                          checked={applyTags}
                          onChange={(e) => setApplyTags(e.target.checked)}
                        />
                        <span>{t("templates.modal.applyTagsLabel")}</span>
                      </label>
                    )}

                    <div className="templates-apply-actions">
                      {activeNoteHasContent ? (
                        <>
                          <button
                            type="button"
                            className="templates-btn-primary"
                            onClick={() => onApplyTemplate(selectedTemplate, "append", applyTags)}
                            title={t("templates.modal.appendTooltip")}
                          >
                            <Plus size={14} aria-hidden="true" />
                            <span>{t("templates.modal.appendButton")}</span>
                          </button>
                          <button
                            type="button"
                            className="templates-btn-secondary"
                            onClick={() => onApplyTemplate(selectedTemplate, "replace", applyTags)}
                            title={t("templates.modal.replaceTooltip")}
                          >
                            {t("templates.modal.replaceButton")}
                          </button>
                          <button
                            type="button"
                            className="templates-btn-ghost"
                            onClick={() => onApplyTemplate(selectedTemplate, "new-note", applyTags)}
                            title={t("templates.modal.newNoteTooltip")}
                          >
                            <FilePlus2 size={14} aria-hidden="true" />
                            <span>{t("nav.newNote")}</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="templates-btn-primary"
                            onClick={() => onApplyTemplate(selectedTemplate, "replace", applyTags)}
                          >
                            <Check size={14} aria-hidden="true" />
                            <span>{t("templates.modal.useTemplateButton")}</span>
                          </button>
                          <button
                            type="button"
                            className="templates-btn-ghost"
                            onClick={() => onApplyTemplate(selectedTemplate, "new-note", applyTags)}
                            title={t("templates.modal.createNewNoteTooltip")}
                          >
                            <FilePlus2 size={14} aria-hidden="true" />
                            <span>{t("templates.modal.createNewNoteButton")}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </footer>
                </>
              ) : (
                <div className="templates-empty-state">
                  <LayoutTemplate size={26} aria-hidden="true" />
                  <p>{t("templates.modal.selectPreviewHint")}</p>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
