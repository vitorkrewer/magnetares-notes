import { useEffect, useState, type FormEvent } from "react";
import { FolderPlus, Sparkles, X, Folder, Briefcase, Code, BookOpen, Star, Heart, Archive, User, Check, Edit2, Tag as TagIcon, Hash, Bookmark, Flag, Zap, CircleDot } from "lucide-react";
import { FolderRecord, NavigationRecord, SmartFolderRecord, TagRecord } from "./types";
import { CustomSelect } from "./CustomSelect";
import { useI18n } from "../i18n";

export type { FolderRecord, NavigationRecord, SmartFolderRecord, TagRecord };

type DialogMode = { kind: "folder"; parentId?: string; folderToEdit?: FolderRecord } | { kind: "tag"; tagToEdit?: TagRecord } | { kind: "smart" };

type OrganizationDialogProps = {
  mode: DialogMode;
  navigation: NavigationRecord;
  onClose: () => void;
  onSaveFolder: (folder: FolderRecord) => Promise<void>;
  onSaveTag: (tag: TagRecord) => Promise<void>;
  onSaveSmartFolder: (smartFolder: SmartFolderRecord) => Promise<void>;
};

export const FOLDER_ICONS = [
  { id: "folder", label: "Pasta", Icon: Folder },
  { id: "briefcase", label: "Trabalho", Icon: Briefcase },
  { id: "code", label: "Código", Icon: Code },
  { id: "book", label: "Estudos", Icon: BookOpen },
  { id: "star", label: "Favorito", Icon: Star },
  { id: "heart", label: "Pessoal", Icon: Heart },
  { id: "archive", label: "Arquivo", Icon: Archive },
  { id: "user", label: "Perfil", Icon: User },
] as const;

export const TAG_ICONS = [
  { id: "tag", label: "Etiqueta", Icon: TagIcon },
  { id: "hash", label: "Hashtag", Icon: Hash },
  { id: "bookmark", label: "Marcador", Icon: Bookmark },
  { id: "flag", label: "Sinalizador", Icon: Flag },
  { id: "zap", label: "Destaque", Icon: Zap },
  { id: "dot", label: "Ponto", Icon: CircleDot },
] as const;

export const FOLDER_COLORS = [
  { id: "#6366f1", name: "Índigo" },
  { id: "#10b981", name: "Esmeralda" },
  { id: "#f59e0b", name: "Âmbar" },
  { id: "#ec4899", name: "Rosa" },
  { id: "#8b5cf6", name: "Roxo" },
  { id: "#06b6d4", name: "Turquesa" },
  { id: "#f97316", name: "Laranja" },
  { id: "#64748b", name: "Grafite" },
];

export function getFolderIconComponent(iconId?: string) {
  const item = FOLDER_ICONS.find((i) => i.id === iconId);
  return item ? item.Icon : Folder;
}

export function getTagIconComponent(iconId?: string) {
  const item = TAG_ICONS.find((i) => i.id === iconId);
  return item ? item.Icon : TagIcon;
}

export function OrganizationDialog({ mode, navigation, onClose, onSaveFolder, onSaveTag, onSaveSmartFolder }: OrganizationDialogProps) {
  const { t } = useI18n();
  const folderToEdit = mode.kind === "folder" ? mode.folderToEdit : undefined;
  const tagToEdit = mode.kind === "tag" ? mode.tagToEdit : undefined;
  const [name, setName] = useState(folderToEdit?.name || tagToEdit?.name || "");
  const [parentId, setParentId] = useState(mode.kind === "folder" ? (folderToEdit ? folderToEdit.parentId ?? "" : mode.parentId ?? "") : "");
  const [selectedIcon, setSelectedIcon] = useState<string>(folderToEdit?.icon || "folder");
  const [selectedTagIcon, setSelectedTagIcon] = useState<string>(tagToEdit?.icon || "tag");
  const [selectedColor, setSelectedColor] = useState<string>(folderToEdit?.color || "#6366f1");
  const [ruleKind, setRuleKind] = useState<SmartFolderRecord["ruleKind"]>("tag");
  const [tagId, setTagId] = useState(navigation.tags[0]?.id ?? "");
  const [dateField, setDateField] = useState<NonNullable<SmartFolderRecord["dateField"]>>("updated_at");
  const [dateRange, setDateRange] = useState<NonNullable<SmartFolderRecord["dateRange"]>>("last_7_days");
  const [checklistState, setChecklistState] = useState<NonNullable<SmartFolderRecord["checklistState"]>>("open");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(folderToEdit?.name || tagToEdit?.name || "");
    setSelectedTagIcon(tagToEdit?.icon || "tag");
  }, [folderToEdit?.name, tagToEdit?.name, tagToEdit?.icon]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError(t("organization.nameRequired"));
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (mode.kind === "folder") {
        await onSaveFolder({
          id: folderToEdit ? folderToEdit.id : crypto.randomUUID(),
          name: name.trim(),
          parentId: parentId || null,
          color: selectedColor,
          icon: selectedIcon,
          noteCount: folderToEdit ? folderToEdit.noteCount : 0
        });
      } else if (mode.kind === "tag") {
        await onSaveTag({
          id: tagToEdit ? tagToEdit.id : crypto.randomUUID(),
          name: name.trim(),
          icon: selectedTagIcon,
          noteCount: tagToEdit?.noteCount ?? 0
        });
      } else {
        await onSaveSmartFolder({
          id: crypto.randomUUID(),
          name: name.trim(),
          ruleKind,
          tagId: ruleKind === "tag" ? tagId : undefined,
          dateField: ruleKind === "date" ? dateField : undefined,
          dateRange: ruleKind === "date" ? dateRange : undefined,
          checklistState: ruleKind === "checklist" ? checklistState : undefined
        });
      }
      onClose();
    } catch {
      setError(t("organization.saveError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="organization-dialog" role="dialog" aria-modal="true" aria-labelledby="organization-dialog-title" onSubmit={submit}>
        <header>
          {mode.kind === "folder"
            ? (folderToEdit ? <Edit2 aria-hidden="true" style={{ color: selectedColor }} /> : <FolderPlus aria-hidden="true" style={{ color: selectedColor }} />)
            : mode.kind === "tag"
              ? <TagIcon aria-hidden="true" style={{ color: "#b87800" }} />
              : <Sparkles aria-hidden="true" />}
          <h2 id="organization-dialog-title">
            {mode.kind === "folder"
                ? (folderToEdit ? t("organization.editFolderTitle") : (mode.parentId ? t("organization.newSubfolderTitle") : t("organization.newFolderTitle")))
                : mode.kind === "tag"
                  ? (tagToEdit ? t("organization.editTagTitle") : t("organization.newTagTitle"))
                  : t("organization.newSmartFolderTitle")}
          </h2>
          <button type="button" onClick={onClose} aria-label={t("common.close")} title={t("common.close")}><X aria-hidden="true" /></button>
        </header>

        <label>
          {mode.kind === "folder" ? t("organization.folderNameLabel") : mode.kind === "tag" ? t("organization.tagNameLabel") : t("organization.nameLabel")}
          <input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder={t("organization.namePlaceholder")} />
        </label>

        {mode.kind === "folder" ? (
          <>
            <label>
              {t("organization.parentFolderLabel")}
              <CustomSelect
                value={parentId}
                options={[
                  { value: "", label: t("organization.noParentFolder") },
                  ...navigation.folders
                    .filter((f) => !folderToEdit || f.id !== folderToEdit.id)
                    .map((folder) => ({ value: folder.id, label: folder.name })),
                ]}
                onChange={setParentId}
                ariaLabel={t("organization.parentFolderLabel")}
              />
            </label>

            <div className="picker-section">
              <span className="picker-label">{t("organization.folderIconLabel")}</span>
              <div className="icon-grid" role="radiogroup" aria-label={t("organization.folderIconLabel")}>
                {FOLDER_ICONS.map(({ id, label, Icon }) => {
                  const isSelected = selectedIcon === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      title={label}
                      className={`picker-btn icon-picker-btn ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedIcon(id)}
                    >
                      <Icon style={{ color: isSelected ? selectedColor : "inherit" }} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="picker-section">
              <span className="picker-label">{t("organization.folderColorLabel")}</span>
              <div className="color-grid" role="radiogroup" aria-label={t("organization.folderColorLabel")}>
                {FOLDER_COLORS.map(({ id, name: colorName }) => {
                  const isSelected = selectedColor === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      title={colorName}
                      className={`picker-btn color-picker-btn ${isSelected ? "selected" : ""}`}
                      style={{ backgroundColor: id }}
                      onClick={() => setSelectedColor(id)}
                    >
                      {isSelected && <Check className="color-check-icon" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : mode.kind === "tag" ? (
          <div className="picker-section">
            <span className="picker-label">{t("organization.tagIconLabel")}</span>
            <div className="icon-grid" role="radiogroup" aria-label={t("organization.tagIconLabel")}>
              {TAG_ICONS.map(({ id, label, Icon }) => {
                const isSelected = selectedTagIcon === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    title={label}
                    className={`picker-btn icon-picker-btn ${isSelected ? "selected" : ""}`}
                    onClick={() => setSelectedTagIcon(id)}
                  >
                    <Icon aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <label>
              {t("organization.groupByLabel")}
              <CustomSelect
                value={ruleKind}
                options={[
                  { value: "tag", label: t("organization.ruleTag") },
                  { value: "date", label: t("organization.ruleDate") },
                  { value: "checklist", label: t("organization.ruleChecklist") },
                ]}
                onChange={(val) => setRuleKind(val as SmartFolderRecord["ruleKind"])}
                ariaLabel={t("organization.groupByLabel")}
              />
            </label>
            {ruleKind === "tag" && (
              <label>
                {t("organization.ruleTag")}
                <CustomSelect
                  value={tagId}
                  options={navigation.tags.map((tag) => ({ value: tag.id, label: `#${tag.name}` }))}
                  onChange={setTagId}
                  placeholder={t("organization.noTagPlaceholder")}
                  ariaLabel={t("organization.ruleTag")}
                />
              </label>
            )}
            {ruleKind === "date" && (
              <div className="dialog-fields-row">
                <label>
                  {t("organization.dateFieldLabel")}
                  <CustomSelect
                    value={dateField}
                    options={[
                      { value: "updated_at", label: t("organization.dateModified") },
                      { value: "created_at", label: t("organization.dateCreated") },
                    ]}
                    onChange={(val) => setDateField(val as typeof dateField)}
                    ariaLabel={t("organization.dateFieldLabel")}
                  />
                </label>
                <label>
                  {t("organization.periodLabel")}
                  <CustomSelect
                    value={dateRange}
                    options={[
                      { value: "today", label: t("organization.periodToday") },
                      { value: "last_7_days", label: t("organization.periodLast7Days") },
                      { value: "last_30_days", label: t("organization.periodLast30Days") },
                    ]}
                    onChange={(val) => setDateRange(val as typeof dateRange)}
                    ariaLabel={t("organization.periodLabel")}
                  />
                </label>
              </div>
            )}
            {ruleKind === "checklist" && (
              <label>
                {t("organization.checklistStateLabel")}
                <CustomSelect
                  value={checklistState}
                  options={[
                    { value: "open", label: t("organization.checklistOpen") },
                    { value: "completed", label: t("organization.checklistCompleted") },
                    { value: "any", label: t("organization.checklistAny") },
                  ]}
                  onChange={(val) => setChecklistState(val as typeof checklistState)}
                  ariaLabel={t("organization.checklistStateLabel")}
                />
              </label>
            )}
          </>
        )}

        {error && <p className="dialog-error" role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={onClose}>{t("common.cancel")}</button>
          <button type="submit" disabled={saving || (mode.kind === "smart" && ruleKind === "tag" && !tagId)}>
            {saving ? t("common.saving") : (folderToEdit || tagToEdit ? t("organization.saveChanges") : t("common.create"))}
          </button>
        </footer>
      </form>
    </div>
  );
}