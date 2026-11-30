import { useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, ArrowRight, Calendar, CheckCircle2, Cloud, Code2, Database, Download, ExternalLink, Eye, EyeOff, FolderOpen, Globe, HardDrive, Info, Moon, RefreshCw, RotateCcw, Scale, Settings, ShieldCheck, Sparkles, Sun, Trash2, User, X, XCircle } from "lucide-react";
import { SyncProfilePanel } from "./SyncProfilePanel";
import { CustomSelect } from "./CustomSelect";
import { useI18n } from "../i18n";
import type { AppInfoRecord, DatabaseMigrationMode, DatabaseTargetInfoRecord, UpdateCheckResultRecord } from "./types";

export type ThemeOption = "light" | "dark" | "system";
export type SettingsTab = "general" | "storage" | "cloud" | "about";

function formatBuildDate(raw?: string): string {
  if (!raw) return "—";
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return trimmed;
}

type SettingsDialogProps = {
  theme: ThemeOption;
  onThemeChange: (theme: ThemeOption) => void;
  dbPath?: string;
  onDbPathChange?: (newPath: string, mode?: DatabaseMigrationMode, isReset?: boolean) => Promise<void>;
  tursoDatabaseURL?: string;
  autoSyncIntervalMinutes?: number;
  syncConfigured?: boolean;
  onSaveSyncConfiguration?: (databaseURL: string, authToken: string) => Promise<void>;
  onAutoSyncIntervalChange?: (minutes: number) => Promise<void>;
  onSyncNow?: () => Promise<any>;
  initialTab?: SettingsTab;
  appInfo?: AppInfoRecord | null;
  updateInfo?: UpdateCheckResultRecord | null;
  checkingUpdates?: boolean;
  updateCheckError?: string;
  onCheckForUpdates?: () => Promise<void>;
  onOpenExternalURL?: (url: string) => void;
  onClose: () => void;
};

export function SettingsDialog({
  theme,
  onThemeChange,
  dbPath = "%LOCALAPPDATA%\\Magnetares Notes\\magnetares.db",
  onDbPathChange,
  tursoDatabaseURL = "",
  autoSyncIntervalMinutes = 0,
  syncConfigured = false,
  onSaveSyncConfiguration,
  onAutoSyncIntervalChange,
  onSyncNow,
  initialTab = "general",
  appInfo,
  updateInfo,
  checkingUpdates = false,
  updateCheckError = "",
  onCheckForUpdates,
  onOpenExternalURL,
  onClose
}: SettingsDialogProps) {
  const { locale, setLocale, t } = useI18n();
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);
  const [currentDbPath, setCurrentDbPath] = useState(dbPath);
  const [dbPathMessage, setDbPathMessage] = useState("");
  const [dbPathError, setDbPathError] = useState(false);
  const [browsingDbDir, setBrowsingDbDir] = useState(false);
  const [inspectingDbPath, setInspectingDbPath] = useState(false);
  const [migratingDbPath, setMigratingDbPath] = useState(false);
  const [dbMigrationDialog, setDbMigrationDialog] = useState<{
    info: DatabaseTargetInfoRecord;
    isReset: boolean;
  } | null>(null);
  const [selectedMigrationMode, setSelectedMigrationMode] = useState<DatabaseMigrationMode>("copy");
  const [currentTursoURL, setCurrentTursoURL] = useState(tursoDatabaseURL);
  const [currentTursoToken, setCurrentTursoToken] = useState("");
  const [currentAutoSyncInterval, setCurrentAutoSyncInterval] = useState(autoSyncIntervalMinutes);
  const [autoSyncMessage, setAutoSyncMessage] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");
  const [syncMessage, setSyncMessage] = useState("");
  const [confirmRestoreOpen, setConfirmRestoreOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");
  const [savingConfig, setSavingConfig] = useState(false);

  const [runningCompliance, setRunningCompliance] = useState(false);
  const [complianceReport, setComplianceReport] = useState<any>(null);

  useEffect(() => {
    setCurrentDbPath(dbPath);
  }, [dbPath]);

  useEffect(() => {
    setCurrentAutoSyncInterval(autoSyncIntervalMinutes);
  }, [autoSyncIntervalMinutes]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const openExternal = (url: string) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return;
      }
    } catch {
      return;
    }
    if (onOpenExternalURL) {
      onOpenExternalURL(url);
      return;
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleRunCompliance = async () => {
    const bridge = window.go?.main?.App;
    setRunningCompliance(true);
    setComplianceReport(null);
    try {
      if (bridge?.RunComplianceAudit) {
        const report = await bridge.RunComplianceAudit();
        setComplianceReport(report);
      } else {
        setComplianceReport({
          passed: true,
          details: [t("dialogs.appModals.complianceWebMock")]
        });
      }
    } catch (err: any) {
      setComplianceReport({
        passed: false,
        details: [err?.message || t("dialogs.appModals.complianceError")]
      });
    } finally {
      setRunningCompliance(false);
    }
  };

  const handleCreateBackup = async () => {
    const bridge = window.go?.main?.App;
    if (!bridge?.CreateDatabaseBackup) return;
    try {
      const path = await bridge.CreateDatabaseBackup();
      if (path) {
        setDbPathMessage(t("dialogs.appModals.backupCreated", { path }));
      }
    } catch (err: any) {
      setDbPathMessage(t("dialogs.appModals.backupError", { err: err?.message || String(err) }));
    }
  };

  const handleRestoreBackup = async () => {
    const bridge = window.go?.main?.App;
    if (!bridge?.RestoreDatabaseBackup) return;
    try {
      const path = await bridge.RestoreDatabaseBackup();
      if (path) {
        setDbPathMessage(t("dialogs.appModals.backupRestored"));
        setTimeout(() => window.location.reload(), 2000);
      }
    } catch (err: any) {
      setDbPathMessage(t("dialogs.appModals.backupRestoreError", { err: err?.message || String(err) }));
    }
  };

  const handleRestoreFromCloud = () => {
    setConfirmRestoreOpen(true);
  };

  const executeRestoreFromCloud = async () => {
    setConfirmRestoreOpen(false);
    const bridge = window.go?.main?.App;
    if (!bridge?.RestoreFromCloud) return;
    try {
      setSyncing(true);
      setSyncStatus("syncing");
      setSyncMessage(t("dialogs.appModals.restoringCloud"));
      const result = await bridge.RestoreFromCloud();
      setSyncStatus("success");
      setSyncMessage(result.message || "");
      setTimeout(() => window.location.reload(), 3000);
    } catch (err: any) {
      setSyncStatus("error");
      setSyncMessage(t("dialogs.appModals.restoreCloudError", { err: err?.message || String(err) }));
    } finally {
      setSyncing(false);
    }
  };

  const handleBrowseDbDirectory = async () => {
    const bridge = window.go?.main?.App;
    if (!bridge?.BrowseDatabaseDirectory) {
      setDbPathError(true);
      setDbPathMessage(t("dialogs.appModals.browseDesktopOnly"));
      return;
    }
    setBrowsingDbDir(true);
    setDbPathMessage("");
    setDbPathError(false);
    try {
      const selected = await bridge.BrowseDatabaseDirectory();
      if (selected) {
        setCurrentDbPath(selected);
      }
    } catch (err: any) {
      setDbPathError(true);
      setDbPathMessage(t("dialogs.appModals.browseError", { err: err?.message || String(err) }));
    } finally {
      setBrowsingDbDir(false);
    }
  };

  const openDbMigrationDialog = (info: DatabaseTargetInfoRecord, isReset: boolean) => {
    if (info.sameLocation) {
      setDbPathError(false);
      setDbPathMessage(
        isReset
          ? t("dialogs.appModals.sameDefaultLocation")
          : t("dialogs.appModals.sameLocation")
      );
      return;
    }
    setSelectedMigrationMode(info.targetExists ? "use_existing" : "copy");
    setDbMigrationDialog({ info, isReset });
  };

  const handleSaveDbPath = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = currentDbPath.trim();
    if (!trimmed) {
      setDbPathError(true);
      setDbPathMessage(t("dialogs.appModals.invalidDbPath"));
      return;
    }
    const bridge = window.go?.main?.App;
    setDbPathMessage("");
    setDbPathError(false);

    if (!bridge?.InspectDatabasePathTarget) {
      try {
        await onDbPathChange?.(trimmed, "copy", false);
        setDbPathMessage(t("dialogs.appModals.dbPathUpdated"));
      } catch (err: any) {
        setDbPathError(true);
        setDbPathMessage(t("dialogs.appModals.dbPathChangeError", { err: err?.message || String(err) }));
      }
      return;
    }

    setInspectingDbPath(true);
    try {
      const info = await bridge.InspectDatabasePathTarget(trimmed);
      openDbMigrationDialog(info, false);
    } catch (err: any) {
      setDbPathError(true);
      setDbPathMessage(t("dialogs.appModals.dbPathValidateError", { err: err?.message || String(err) }));
    } finally {
      setInspectingDbPath(false);
    }
  };

  const handleInspectDefaultDbPath = async () => {
    const bridge = window.go?.main?.App;
    setDbPathMessage("");
    setDbPathError(false);

    if (!bridge?.InspectDatabasePathTarget) {
      try {
        await onDbPathChange?.("", "copy", true);
        setDbPathMessage(t("dialogs.appModals.defaultRestored"));
      } catch (err: any) {
        setDbPathError(true);
        setDbPathMessage(t("dialogs.appModals.defaultRestoreError", { err: err?.message || String(err) }));
      }
      return;
    }

    setInspectingDbPath(true);
    try {
      const probe = await bridge.InspectDatabasePathTarget(currentDbPath.trim() || dbPath);
      const targetDefault = probe.defaultPath || dbPath;
      const defaultInfo =
        probe.resolvedPath === targetDefault
          ? probe
          : await bridge.InspectDatabasePathTarget(targetDefault);
      openDbMigrationDialog(defaultInfo, true);
    } catch (err: any) {
      setDbPathError(true);
      setDbPathMessage(t("dialogs.appModals.defaultInspectError", { err: err?.message || String(err) }));
    } finally {
      setInspectingDbPath(false);
    }
  };

  const handleConfirmDbMigration = async () => {
    if (!dbMigrationDialog) return;
    setMigratingDbPath(true);
    setDbPathMessage("");
    setDbPathError(false);
    try {
      const targetPath = dbMigrationDialog.info.resolvedPath;
      await onDbPathChange?.(targetPath, selectedMigrationMode, dbMigrationDialog.isReset);
      setCurrentDbPath(targetPath);
      setDbMigrationDialog(null);
      setDbPathError(false);
      setDbPathMessage(
        dbMigrationDialog.isReset
          ? t("dialogs.appModals.dbMigratedReset")
          : t("dialogs.appModals.dbMigratedOk")
      );
    } catch (err: any) {
      setDbPathError(true);
      setDbPathMessage(t("dialogs.appModals.dbMigrateError", { err: err?.message || String(err) }));
    } finally {
      setMigratingDbPath(false);
    }
  };

  const handleTestConnection = async () => {
    const bridge = window.go?.main?.App;
    if (!currentTursoURL.trim()) {
      setTestStatus("error");
      setTestMessage(t("settings.cloud.missingUrl"));
      return;
    }
    if (!currentTursoToken.trim() && !syncConfigured) {
      setTestStatus("error");
      setTestMessage(t("settings.cloud.missingToken"));
      return;
    }

    setTesting(true);
    setTestStatus("testing");
    setTestMessage(t("settings.cloud.testing"));

    try {
      if (bridge?.TestTursoConnection) {
        const msg = await bridge.TestTursoConnection(currentTursoURL.trim(), currentTursoToken.trim());
        setTestStatus("success");
        setTestMessage(msg || t("settings.cloud.testSuccess"));
      } else {
        setTestStatus("success");
        setTestMessage(t("settings.cloud.testWebMock"));
      }
    } catch (err: any) {
      setTestStatus("error");
      setTestMessage(err?.message || err?.toString() || t("settings.cloud.testError"));
    } finally {
      setTesting(false);
    }
  };

  const handleSaveCloudSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentTursoURL.trim()) {
      setTestStatus("error");
      setTestMessage("Informe a URL do seu banco na nuvem.");
      return;
    }

    setSavingConfig(true);
    try {
      await onSaveSyncConfiguration?.(currentTursoURL.trim(), currentTursoToken);
      setCurrentTursoToken("");
      setTestStatus("success");
      setTestMessage("Configuração salva com sucesso! Token guardado com segurança no cofre do sistema.");
    } catch (err: any) {
      setTestStatus("error");
      setTestMessage(err?.message || "Não foi possível salvar a configuração da nuvem.");
    } finally {
      setSavingConfig(false);
    }
  };

  const handleAutoSyncIntervalChange = async (minutes: number) => {
    setCurrentAutoSyncInterval(minutes);
    setAutoSyncMessage("");
    try {
      await onAutoSyncIntervalChange?.(minutes);
      setAutoSyncMessage(minutes === 0 ? "Sincronização automática desativada." : "Intervalo automático atualizado.");
    } catch (err: any) {
      setCurrentAutoSyncInterval(autoSyncIntervalMinutes);
      setAutoSyncMessage(err?.message || "Não foi possível salvar o intervalo automático.");
    }
  };

  const handleSync = async () => {
    if (!onSyncNow) {
      setSyncStatus("error");
      setSyncMessage("Servidor não configurado ou desconectado.");
      return;
    }
    setSyncing(true);
    setSyncStatus("syncing");
    setSyncMessage("Sincronizando notas com a nuvem...");
    try {
      const res = await onSyncNow();
      setSyncStatus("success");
      const msg = res?.message || (res?.uploaded !== undefined
        ? `Sincronização concluída: ${res.uploaded} enviadas, ${res.downloaded} recebidas, ${res.conflicts} conflitos.`
        : "Sincronização concluída com sucesso!");
      setSyncMessage(msg);
    } catch (err: any) {
      setSyncStatus("error");
      const errorMsg = err?.message || err?.toString() || "Falha ao sincronizar. Verifique a URL, token e conexão de internet.";
      setSyncMessage(errorMsg);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-dialog-title">
        <header className="settings-dialog-header">
          <Settings aria-hidden="true" />
          <h2 id="settings-dialog-title">{t("settings.title")}</h2>
          <button type="button" onClick={onClose} aria-label={t("common.close")} title={t("common.close")}>
            <X aria-hidden="true" />
          </button>
        </header>

        <div className="settings-tabs">
          <button
            type="button"
            className={`settings-tab ${activeTab === "general" ? "active" : ""}`}
            onClick={() => setActiveTab("general")}
          >
            <Sun aria-hidden="true" /> {t("settings.tabs.general")}
          </button>
          <button
            type="button"
            className={`settings-tab ${activeTab === "storage" ? "active" : ""}`}
            onClick={() => setActiveTab("storage")}
          >
            <HardDrive aria-hidden="true" /> {t("settings.tabs.storage")}
          </button>
          <button
            type="button"
            className={`settings-tab ${activeTab === "cloud" ? "active" : ""}`}
            onClick={() => setActiveTab("cloud")}
          >
            <Cloud aria-hidden="true" /> {t("settings.tabs.cloud")}
          </button>
          <button
            type="button"
            className={`settings-tab ${activeTab === "about" ? "active" : ""}`}
            onClick={() => setActiveTab("about")}
          >
            <Info aria-hidden="true" /> {t("settings.tabs.about")}
          </button>
        </div>

        <div className="settings-content">
          {activeTab === "general" && (
            <div className="settings-section">
              <h3>{t("settings.appearance.title")}</h3>
              <p className="settings-desc">{t("settings.appearance.description")}</p>
              <div className="theme-options">
                <button
                  type="button"
                  className={`theme-card ${theme === "light" ? "selected" : ""}`}
                  onClick={() => onThemeChange("light")}
                >
                  <Sun aria-hidden="true" />
                  <strong>{t("settings.appearance.lightTitle")}</strong>
                  <span>{t("settings.appearance.lightDesc")}</span>
                </button>
                <button
                  type="button"
                  className={`theme-card ${theme === "dark" ? "selected" : ""}`}
                  onClick={() => onThemeChange("dark")}
                >
                  <Moon aria-hidden="true" />
                  <strong>{t("settings.appearance.darkTitle")}</strong>
                  <span>{t("settings.appearance.darkDesc")}</span>
                </button>
              </div>

              <h3 style={{ marginTop: 24 }}>{t("settings.language.title")}</h3>
              <p className="settings-desc">{t("settings.language.description")}</p>
              <div className="theme-options">
                <button
                  type="button"
                  className={`theme-card ${locale === "pt-BR" ? "selected" : ""}`}
                  onClick={() => setLocale("pt-BR")}
                >
                  <Globe aria-hidden="true" />
                  <strong>{t("settings.language.ptBRTitle")}</strong>
                  <span>{t("settings.language.ptBRDesc")}</span>
                </button>
                <button
                  type="button"
                  className={`theme-card ${locale === "en" ? "selected" : ""}`}
                  onClick={() => setLocale("en")}
                >
                  <Globe aria-hidden="true" />
                  <strong>{t("settings.language.enTitle")}</strong>
                  <span>{t("settings.language.enDesc")}</span>
                </button>
                <button
                  type="button"
                  className={`theme-card ${locale === "es" ? "selected" : ""}`}
                  onClick={() => setLocale("es")}
                >
                  <Globe aria-hidden="true" />
                  <strong>{t("settings.language.esTitle")}</strong>
                  <span>{t("settings.language.esDesc")}</span>
                </button>
              </div>
              <p className="settings-desc" style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>
                {t("settings.language.comingSoonNote")}
              </p>
            </div>
          )}

          {activeTab === "storage" && (
            <div className="settings-section">
              <h3>{t("settings.storage.title")}</h3>
              <p className="settings-desc">{t("settings.storage.description")}</p>
              <form onSubmit={(e) => void handleSaveDbPath(e)} className="storage-path-box">
                <label htmlFor="db-path-input">{t("settings.storage.dbLocationLabel")}</label>
                <div className="cloud-input-group db-path-input-group">
                  <input
                    id="db-path-input"
                    value={currentDbPath}
                    onChange={(e) => setCurrentDbPath(e.target.value)}
                  />
                  <button
                    type="button"
                    className="test-connection-btn db-browse-btn"
                    onClick={() => void handleBrowseDbDirectory()}
                    disabled={browsingDbDir || inspectingDbPath || migratingDbPath}
                  >
                    <FolderOpen size={15} aria-hidden="true" />
                    {browsingDbDir ? t("settings.storage.browseOpening") : t("settings.storage.browse")}
                  </button>
                  <button
                    type="submit"
                    className="test-connection-btn"
                    style={{ height: 38, padding: "0 16px" }}
                    disabled={inspectingDbPath || migratingDbPath}
                  >
                    {inspectingDbPath ? t("settings.storage.checking") : t("settings.storage.saveLocation")}
                  </button>
                </div>
                <div className="db-path-actions-row">
                  <button
                    type="button"
                    className="db-reset-link-btn"
                    onClick={() => void handleInspectDefaultDbPath()}
                    disabled={inspectingDbPath || migratingDbPath}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    {t("settings.storage.restoreDefault")}
                  </button>
                </div>
                {dbPathMessage && (
                  <p className={`sync-status-msg ${dbPathError ? "error" : "success"}`}>
                    {dbPathMessage}
                  </p>
                )}
                <small>{t("settings.storage.walNote")}</small>
              </form>

              <div className="sync-actions-box" style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid var(--border)" }}>
                <div className="sync-actions-header">
                  <strong>{t("settings.storage.backupTitle")}</strong>
                  <p className="settings-desc" style={{ margin: "4px 0 10px" }}>
                    {t("settings.storage.backupDesc")}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button type="button" className="test-connection-btn" style={{ height: 38, padding: "0 16px" }} onClick={() => void handleCreateBackup()}>
                    <HardDrive size={16} /> {t("settings.storage.createBackup")}
                  </button>
                  <button type="button" className="test-connection-btn" style={{ height: 38, padding: "0 16px" }} onClick={() => void handleRestoreBackup()}>
                    <RefreshCw size={16} /> {t("settings.storage.restoreBackup")}
                  </button>
                </div>
              </div>

              <div className="sync-actions-box" style={{ marginTop: 24, paddingTop: 18 }}>
                <div className="sync-actions-header">
                  <strong>{t("settings.storage.complianceTitle")}</strong>
                  <p className="settings-desc" style={{ margin: "4px 0 10px" }}>
                    {t("settings.storage.complianceDesc")}
                  </p>
                </div>
                <button
                  type="button"
                  className="test-connection-btn"
                  onClick={() => void handleRunCompliance()}
                  disabled={runningCompliance}
                  style={{ height: 38, width: "fit-content", padding: "0 16px" }}
                >
                  <ShieldCheck aria-hidden="true" />
                  {runningCompliance ? t("settings.storage.runningCompliance") : t("settings.storage.runCompliance")}
                </button>
                {complianceReport && (
                  <div className={`status-feedback-box ${complianceReport.passed ? "success" : "error"}`} style={{ flexDirection: "column", alignItems: "flex-start", width: "100%" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                      <ShieldCheck aria-hidden="true" />
                      <span>{t("settings.storage.complianceReportTitle", { when: complianceReport.auditedAt || t("settings.storage.nowLabel") })}</span>
                    </div>
                    <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
                      {(complianceReport.details || []).map((detail: string, idx: number) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "cloud" && (
            <div className="settings-section">
              <div className="cloud-header-status-row">
                <div>
                  <h3>{t("settings.cloud.title")}</h3>
                  <p className="settings-desc">
                    {t("settings.cloud.descriptionPrefix")}
                    <strong>{t("settings.cloud.descriptionStrong")}</strong>
                    {t("settings.cloud.descriptionSuffix")}
                  </p>
                </div>
                <span className={`connection-badge ${syncConfigured ? "connected" : "disconnected"}`}>
                  <span className="sync-dot" /> {syncConfigured ? t("settings.cloud.connectedBadge") : t("settings.cloud.disconnectedBadge")}
                </span>
              </div>
              
              <form onSubmit={handleSaveCloudSettings} className="cloud-form">
                <label htmlFor="turso-url-input">{t("settings.cloud.urlLabel")}</label>
                <div className="cloud-input-group">
                  <input
                    id="turso-url-input"
                    value={currentTursoURL}
                    onChange={(e) => setCurrentTursoURL(e.target.value)}
                    placeholder={t("settings.cloud.urlPlaceholder")}
                  />
                </div>

                <label htmlFor="turso-token-input">{t("settings.cloud.tokenLabel")}</label>
                <div className="cloud-input-group">
                  <input
                    id="turso-token-input"
                    type={showToken ? "text" : "password"}
                    value={currentTursoToken}
                    onChange={(e) => setCurrentTursoToken(e.target.value)}
                    placeholder={syncConfigured ? t("settings.cloud.tokenPlaceholderSaved") : t("settings.cloud.tokenPlaceholderEmpty")}
                  />
                  <button
                    type="button"
                    className="toggle-token-btn"
                    onClick={() => setShowToken((value) => !value)}
                    title={showToken ? t("settings.cloud.hideToken") : t("settings.cloud.showToken")}
                    aria-label={showToken ? t("settings.cloud.hideToken") : t("settings.cloud.showToken")}
                  >
                    {showToken ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
                <div className="security-notice">
                  <ShieldCheck aria-hidden="true" />
                  <span>{t("settings.cloud.securityNotice")}</span>
                </div>

                <div className="save-cloud-btn-row">
                  <button
                    type="button"
                    className="test-connection-btn"
                    onClick={() => void handleTestConnection()}
                    disabled={testing}
                  >
                    {testing ? <RefreshCw className="spinning" aria-hidden="true" /> : <Info aria-hidden="true" />}
                    {testing ? t("settings.cloud.testingBtn") : t("settings.cloud.testConnectionBtn")}
                  </button>

                  <button type="submit" className="save-cloud-settings-btn" disabled={savingConfig}>
                    {syncConfigured ? t("settings.cloud.updateCloudBtn") : t("settings.cloud.connectCloudBtn")}
                  </button>
                </div>

                {testMessage && (
                  <div className={`status-feedback-box ${testStatus}`}>
                    {testStatus === "success" && <CheckCircle2 aria-hidden="true" />}
                    {testStatus === "error" && <XCircle aria-hidden="true" />}
                    {testStatus === "testing" && <RefreshCw className="spinning" aria-hidden="true" />}
                    <span>{testMessage}</span>
                  </div>
                )}
              </form>

              <div className="auto-sync-settings">
                <div className="auto-sync-settings-copy">
                  <strong>{t("settings.cloud.autoSyncTitle")}</strong>
                  <small>{t("settings.cloud.autoSyncDesc")}</small>
                </div>
                <label htmlFor="auto-sync-interval">{t("settings.cloud.frequencyLabel")}</label>
                <CustomSelect
                  id="auto-sync-interval"
                  className="auto-sync-select"
                  value={String(currentAutoSyncInterval)}
                  disabled={!syncConfigured || !onAutoSyncIntervalChange}
                  ariaLabel={t("settings.cloud.frequencyAriaLabel")}
                  options={[
                    { value: "0", label: t("settings.cloud.freqDisabled") },
                    { value: "5", label: t("settings.cloud.freq5Min") },
                    { value: "15", label: t("settings.cloud.freq15Min") },
                    { value: "30", label: t("settings.cloud.freq30Min") },
                    { value: "60", label: t("settings.cloud.freq60Min") },
                  ]}
                  onChange={(val) => void handleAutoSyncIntervalChange(Number(val))}
                />
                {autoSyncMessage && <small className="auto-sync-message">{autoSyncMessage}</small>}
              </div>

              {syncConfigured && <SyncProfilePanel refreshKey={`${tursoDatabaseURL}|${syncConfigured}`} />}

              <div className="sync-actions-box">
                <div className="sync-actions-header">
                  <strong>{t("settings.cloud.manualSyncHeader")}</strong>
                </div>
                <button type="button" className="sync-now-btn" onClick={() => void handleSync()} disabled={syncing}>
                  <RefreshCw className={syncing ? "spinning" : ""} aria-hidden="true" />
                  {syncing ? t("settings.cloud.syncingBtn") : t("settings.cloud.syncNowBtn")}
                </button>
                {syncMessage && (
                  <div className={`status-feedback-box ${syncStatus}`}>
                    {syncStatus === "success" && <CheckCircle2 aria-hidden="true" />}
                    {syncStatus === "error" && <XCircle aria-hidden="true" />}
                    {syncStatus === "syncing" && <RefreshCw className="spinning" aria-hidden="true" />}
                    <span>{syncMessage}</span>
                  </div>
                )}
              </div>

              {syncConfigured && (
                <div className="sync-actions-box" style={{ marginTop: 32, borderTop: "1px solid var(--border)", paddingTop: 24 }}>
                  <div className="sync-actions-header">
                    <strong>{t("settings.cloud.emergencyTitle")}</strong>
                    <p className="settings-desc" style={{ margin: "4px 0 10px" }}>
                      {t("settings.cloud.emergencyDesc")}
                    </p>
                  </div>
                  <button type="button" className="test-connection-btn" style={{ height: 38, padding: "0 16px" }} onClick={() => void handleRestoreFromCloud()} disabled={syncing}>
                    <Cloud size={16} /> {t("settings.cloud.emergencyBtn")}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === "about" && (() => {
            const appName = appInfo?.appName || "Magnetares Notes";
            const version = appInfo?.version || "2.0.0";
            const buildDateLabel = formatBuildDate(appInfo?.buildDate || "2026-11-12");
            const description =
              appInfo?.description ||
              "Caderno de anotações local-first, rápido e privado com suporte a Markdown rico, fórmulas científicas, tarefas, stickers e mapas mentais.";
            const author = appInfo?.author || "Vitor Krewer";
            const authorUrl = appInfo?.authorUrl || "https://www.linkedin.com/in/vitorkrewer/";
            const repository = appInfo?.repository || "https://github.com/vitorkrewer/magnetares-notes";
            const website = appInfo?.website || "https://vitorkrewer.github.io/magnetares-notes/";
            const license = appInfo?.license || "Source-Available (Uso Pessoal Não-Comercial)";
            const changelogUrl = `${repository.replace(/\/+$/, "")}/releases`;

            return (
              <div className="settings-section about-settings">
                <div className="about-hero-card">
                  <div className="about-hero-top">
                    <div>
                      <h3>{appName}</h3>
                      <p className="about-slogan">{t("settings.about.slogan")}</p>
                    </div>
                    <div className="about-badges">
                      <span className="about-version-badge">v{version}</span>
                      <span className="about-date-badge">
                        <Calendar aria-hidden="true" /> {buildDateLabel}
                      </span>
                    </div>
                  </div>
                  <p className="about-description">{description}</p>
                </div>

                <div className="about-update-box">
                  <div className="about-update-header">
                    <div>
                      <h4>{t("settings.about.updatesTitle")}</h4>
                      <p className="settings-desc" style={{ margin: 0 }}>
                        {t("settings.about.updatesDesc")}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="about-check-btn"
                      onClick={() => void onCheckForUpdates?.()}
                      disabled={checkingUpdates || !onCheckForUpdates}
                    >
                      <RefreshCw className={checkingUpdates ? "spinning" : ""} aria-hidden="true" />
                      {checkingUpdates ? t("settings.about.checkingUpdates") : t("settings.about.checkUpdates")}
                    </button>
                  </div>

                  {updateCheckError ? (
                    <div className="status-feedback-box error">
                      <XCircle aria-hidden="true" />
                      <span>{updateCheckError}</span>
                    </div>
                  ) : updateInfo?.hasUpdate ? (
                    <div className="about-update-available">
                      <div className="about-update-available-info">
                        <Sparkles aria-hidden="true" />
                        <div>
                          <strong>{t("settings.about.newVersionAvailable", { version: updateInfo.latestVersion })}</strong>
                          <span>
                            {t("settings.about.currentVersion", { version: updateInfo.currentVersion })}
                            {updateInfo.releaseName ? ` · ${updateInfo.releaseName}` : ""}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="about-download-btn"
                        onClick={() => openExternal(updateInfo.websiteUrl || updateInfo.downloadUrl || website)}
                      >
                        <Download aria-hidden="true" /> {t("settings.about.downloadUpdate")}
                      </button>
                    </div>
                  ) : updateInfo ? (
                    <div className="status-feedback-box success">
                      <CheckCircle2 aria-hidden="true" />
                      <span>{t("settings.about.upToDate", { version: updateInfo.currentVersion })}</span>
                    </div>
                  ) : (
                    <p className="about-update-hint">
                      {t("settings.about.checkHint")}
                    </p>
                  )}
                </div>

                <div className="about-dev-section">
                  <h4>{t("settings.about.devSection")}</h4>
                  <div className="about-meta-grid">
                    <div className="about-meta-item">
                      <span className="about-meta-label">
                        <User aria-hidden="true" /> {t("settings.about.developer")}
                      </span>
                      <strong>{author}</strong>
                    </div>
                    <div className="about-meta-item">
                      <span className="about-meta-label">
                        <Scale aria-hidden="true" /> {t("settings.about.license")}
                      </span>
                      <strong>{license}</strong>
                    </div>
                  </div>

                  <div className="about-links-row">
                    <button type="button" className="about-link-btn" onClick={() => openExternal(website)}>
                      <Globe aria-hidden="true" /> {t("settings.about.officialWebsite")}
                    </button>
                    <button type="button" className="about-link-btn" onClick={() => openExternal(repository)}>
                      <Code2 aria-hidden="true" /> {t("settings.about.github")}
                    </button>
                    <button type="button" className="about-link-btn" onClick={() => openExternal(authorUrl)}>
                      <ExternalLink aria-hidden="true" /> {t("settings.about.linkedin")}
                    </button>
                    <button type="button" className="about-link-btn" onClick={() => openExternal(changelogUrl)}>
                      <Sparkles aria-hidden="true" /> {t("settings.about.changelog")}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {dbMigrationDialog && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !migratingDbPath) {
              setDbMigrationDialog(null);
            }
          }}
        >
          <div
            className="organization-dialog db-migration-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="db-migration-dialog-title"
          >
            <header>
              <Database aria-hidden="true" />
              <h2 id="db-migration-dialog-title">
                {dbMigrationDialog.isReset
                  ? t("dialogs.dbMigration.resetTitle")
                  : t("dialogs.dbMigration.changeTitle")}
              </h2>
              <button
                type="button"
                onClick={() => !migratingDbPath && setDbMigrationDialog(null)}
                disabled={migratingDbPath}
                aria-label={t("common.close")}
                title={t("common.close")}
              >
                <X aria-hidden="true" />
              </button>
            </header>

            <div className="db-migration-summary">
              <div className="db-migration-path-block">
                <span className="db-migration-path-label">
                  {t("dialogs.dbMigration.currentOrigin", {
                    count: dbMigrationDialog.info.currentNotes,
                    unit: dbMigrationDialog.info.currentNotes === 1 ? t("dialogs.dbMigration.noteSingular") : t("dialogs.dbMigration.notePlural"),
                  })}
                </span>
                <code className="db-migration-path-value" title={dbMigrationDialog.info.currentPath}>
                  {dbMigrationDialog.info.currentPath}
                </code>
              </div>

              <div className="db-migration-arrow" aria-hidden="true">
                <ArrowRight size={16} />
              </div>

              <div className="db-migration-path-block">
                <span className="db-migration-path-label">{t("dialogs.dbMigration.newDestination")}</span>
                <code className="db-migration-path-value" title={dbMigrationDialog.info.resolvedPath}>
                  {dbMigrationDialog.info.resolvedPath}
                </code>
              </div>
            </div>

            <div className="db-migration-safety-note">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>
                {t("dialogs.dbMigration.safetyNote")}
              </span>
            </div>

            {dbMigrationDialog.info.targetExists && (
              <div className="db-migration-target-alert">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>
                  {t("dialogs.dbMigration.targetExistsPrefix")} <code>.db</code> {t("dialogs.dbMigration.targetExistsMid")}{" "}
                  <strong>
                    {dbMigrationDialog.info.targetNotes}{" "}
                    {dbMigrationDialog.info.targetNotes === 1 ? t("dialogs.dbMigration.noteSingular") : t("dialogs.dbMigration.notePlural")}
                  </strong>
                  {t("dialogs.dbMigration.targetExistsSuffix")}
                </span>
              </div>
            )}

            <div className="db-migration-options" role="radiogroup" aria-label={t("dialogs.dbMigration.modeAria")}>
              {dbMigrationDialog.info.targetExists ? (
                <>
                  <label
                    className={`db-migration-option${
                      selectedMigrationMode === "use_existing" ? " is-selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="db-migration-mode"
                      value="use_existing"
                      checked={selectedMigrationMode === "use_existing"}
                      onChange={() => setSelectedMigrationMode("use_existing")}
                      disabled={migratingDbPath}
                    />
                    <div className="db-migration-option-content">
                      <div className="db-migration-option-title">
                        <strong>{t("dialogs.dbMigration.useExistingTitle")}</strong>
                        <span className="db-migration-badge">{t("dialogs.dbMigration.useExistingBadge")}</span>
                      </div>
                      <p>
                        {t("dialogs.dbMigration.useExistingDesc", {
                          count: dbMigrationDialog.info.targetNotes,
                          unit: dbMigrationDialog.info.targetNotes === 1 ? t("dialogs.dbMigration.noteSingular") : t("dialogs.dbMigration.notePlural"),
                        })}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`db-migration-option${
                      selectedMigrationMode === "copy" ? " is-selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="db-migration-mode"
                      value="copy"
                      checked={selectedMigrationMode === "copy"}
                      onChange={() => setSelectedMigrationMode("copy")}
                      disabled={migratingDbPath}
                    />
                    <div className="db-migration-option-content">
                      <div className="db-migration-option-title">
                        <strong>{t("dialogs.dbMigration.replaceTitle")}</strong>
                      </div>
                      <p>
                        {t("dialogs.dbMigration.replaceDescPrefix")}{" "}
                        <code>.bak</code> {t("dialogs.dbMigration.replaceDescSuffix")}
                      </p>
                    </div>
                  </label>
                </>
              ) : (
                <>
                  <label
                    className={`db-migration-option${
                      selectedMigrationMode === "copy" ? " is-selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="db-migration-mode"
                      value="copy"
                      checked={selectedMigrationMode === "copy"}
                      onChange={() => setSelectedMigrationMode("copy")}
                      disabled={migratingDbPath}
                    />
                    <div className="db-migration-option-content">
                      <div className="db-migration-option-title">
                        <strong>{t("dialogs.dbMigration.copyTitle")}</strong>
                        <span className="db-migration-badge recommended">{t("dialogs.dbMigration.recommendedBadge")}</span>
                      </div>
                      <p>
                        {t("dialogs.dbMigration.copyDesc")}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`db-migration-option${
                      selectedMigrationMode === "fresh" ? " is-selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="db-migration-mode"
                      value="fresh"
                      checked={selectedMigrationMode === "fresh"}
                      onChange={() => setSelectedMigrationMode("fresh")}
                      disabled={migratingDbPath}
                    />
                    <div className="db-migration-option-content">
                      <div className="db-migration-option-title">
                        <strong>{t("dialogs.dbMigration.freshTitle")}</strong>
                      </div>
                      <p>
                        {t("dialogs.dbMigration.freshDesc")}
                      </p>
                    </div>
                  </label>
                </>
              )}
            </div>

            {dbPathMessage && dbPathError && (
              <p className="sync-status-msg error" style={{ marginTop: 10 }}>
                {dbPathMessage}
              </p>
            )}

            <footer>
              <button
                type="button"
                className="ghost"
                onClick={() => setDbMigrationDialog(null)}
                disabled={migratingDbPath}
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="db-migration-confirm-btn"
                onClick={() => void handleConfirmDbMigration()}
                disabled={migratingDbPath}
              >
                {migratingDbPath ? t("dialogs.dbMigration.migrating") : t("dialogs.dbMigration.confirmBtn")}
              </button>
            </footer>
          </div>
        </div>
      )}

      {confirmRestoreOpen && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setConfirmRestoreOpen(false)}>
          <div className="organization-dialog" role="dialog" aria-modal="true" aria-labelledby="restore-confirm-dialog-title" style={{ maxWidth: 440 }}>
            <header>
              <Trash2 aria-hidden="true" style={{ color: "#ef4444" }} />
              <h2 id="restore-confirm-dialog-title">{t("settings.cloud.restoreModalTitle")}</h2>
              <button type="button" onClick={() => setConfirmRestoreOpen(false)} aria-label={t("common.close")} title={t("common.close")}><X aria-hidden="true" /></button>
            </header>
            <p style={{ marginTop: 12, marginBottom: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.5 }}>
              {t("settings.cloud.restoreModalDesc")}
            </p>
            <footer>
              <button type="button" className="ghost" onClick={() => setConfirmRestoreOpen(false)}>{t("common.cancel")}</button>
              <button
                type="button"
                style={{ background: "#dc2626", color: "#ffffff", borderColor: "#b91c1c" }}
                onClick={() => void executeRestoreFromCloud()}
              >
                {t("settings.cloud.restoreModalConfirm")}
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
