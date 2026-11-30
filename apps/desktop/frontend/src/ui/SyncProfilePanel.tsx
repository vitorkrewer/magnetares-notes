import { useCallback, useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, Crown, Fingerprint, RefreshCw, Trash2, Undo2, X, XCircle } from "lucide-react";
import type { RemoteSyncProfile, SyncProfileInfo } from "./types";
import { useI18n } from "../i18n";

type SyncProfilePanelProps = {
  // Muda quando a configuração da nuvem é salva, para recarregar o perfil.
  refreshKey?: string;
};

function shortId(id: string) {
  return id.length > 8 ? id.slice(0, 8) : id;
}

function formatDate(value: string | null | undefined, locale: string) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(locale);
}

export function SyncProfilePanel({ refreshKey = "" }: SyncProfilePanelProps) {
  const { t, locale } = useI18n();
  const sourceLabels: Record<SyncProfileInfo["source"], string> = {
    remote: t("dialogs.syncProfile.sourceRemote"),
    explicit: t("dialogs.syncProfile.sourceExplicit"),
    legacy: t("dialogs.syncProfile.sourceLegacy"),
    derived: t("dialogs.syncProfile.sourceDerived"),
    local: t("dialogs.syncProfile.sourceLocal"),
  };
  const [info, setInfo] = useState<SyncProfileInfo | null>(null);
  const [profiles, setProfiles] = useState<RemoteSyncProfile[] | null>(null);
  const [busy, setBusy] = useState<string>("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  const loadInfo = useCallback(async () => {
    const bridge = window.go?.main?.App;
    if (!bridge?.GetSyncProfileInfo) return;
    try {
      setInfo(await bridge.GetSyncProfileInfo());
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || String(err) });
    }
  }, []);

  useEffect(() => {
    void loadInfo();
    setProfiles(null);
  }, [loadInfo, refreshKey]);

  const run = async (key: string, action: () => Promise<string | void>) => {
    setBusy(key);
    setFeedback(null);
    try {
      const message = await action();
      if (message) setFeedback({ type: "success", message });
    } catch (err: any) {
      setFeedback({ type: "error", message: err?.message || String(err) });
    } finally {
      setBusy("");
    }
  };

  const reloadProfiles = async () => {
    const bridge = window.go?.main?.App;
    if (!bridge?.ListRemoteSyncProfiles) throw new Error(t("dialogs.syncProfile.desktopOnly"));
    const list = await bridge.ListRemoteSyncProfiles();
    setProfiles(list);
    return list;
  };

  const handleScan = () =>
    run("scan", async () => {
      const list = await reloadProfiles();
      const others = list.filter((profile) => !profile.primary).length;
      if (!list.some((profile) => profile.primary)) {
        return t("dialogs.syncProfile.noPrimaryYet");
      }
      return others > 0
        ? t("dialogs.syncProfile.othersFound", { count: others })
        : t("dialogs.syncProfile.allInPrimary");
    });

  const handleMakePrimary = (profileId: string) => {
    setConfirmAction({
      title: t("dialogs.syncProfile.confirmPrimaryTitle"),
      message: t("dialogs.syncProfile.confirmPrimaryMsg", { id: shortId(profileId) }),
      confirmLabel: t("dialogs.syncProfile.confirmPrimaryBtn"),
      danger: false,
      onConfirm: () => {
        void run(`primary-${profileId}`, async () => {
          const bridge = window.go?.main?.App;
          if (!bridge?.SetPrimarySyncProfile) throw new Error(t("dialogs.syncProfile.desktopOnly"));
          const message = await bridge.SetPrimarySyncProfile(profileId);
          await reloadProfiles();
          return message;
        });
      },
    });
  };

  const handlePurge = (profile: RemoteSyncProfile) => {
    setConfirmAction({
      title: t("dialogs.syncProfile.confirmPurgeTitle"),
      message: t("dialogs.syncProfile.confirmPurgeMsg", { id: shortId(profile.profileId) }),
      confirmLabel: t("dialogs.syncProfile.confirmPurgeBtn"),
      danger: true,
      onConfirm: () => {
        void run(`purge-${profile.profileId}`, async () => {
          const bridge = window.go?.main?.App;
          if (!bridge?.PurgeRemoteSyncProfile) throw new Error(t("dialogs.syncProfile.desktopOnly"));
          const message = await bridge.PurgeRemoteSyncProfile(profile.profileId);
          await reloadProfiles();
          return message;
        });
      },
    });
  };

  const handleReset = () =>
    run("reset", async () => {
      const bridge = window.go?.main?.App;
      if (!bridge?.SetSyncProfileID) throw new Error(t("dialogs.syncProfile.desktopOnly"));
      await bridge.SetSyncProfileID("");
      await loadInfo();
      setProfiles(null);
      return t("dialogs.syncProfile.resetSuccess");
    });

  const handleCopy = async () => {
    if (!info) return;
    try {
      await navigator.clipboard.writeText(info.profileId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setFeedback({ type: "error", message: t("dialogs.syncProfile.copyError") });
    }
  };

  if (!info) return null;

  const switchPending = info.source === "explicit" && info.storedProfileId !== "" && info.storedProfileId !== info.profileId;

  return (
    <section className="sync-profile-panel" aria-labelledby="sync-profile-title">
      <header className="sync-profile-header">
        <Fingerprint aria-hidden="true" />
        <div>
          <strong id="sync-profile-title">{t("dialogs.syncProfile.title")}</strong>
          <small>{t("dialogs.syncProfile.subtitle")}</small>
        </div>
      </header>

      <dl className="sync-profile-facts">
        <dt>{t("dialogs.syncProfile.profileLabel")}</dt>
        <dd>
          <code title={info.profileId}>{info.profileId}</code>
          <button type="button" id="sync-profile-copy" className="sync-profile-icon-btn" onClick={() => void handleCopy()} title={t("dialogs.syncProfile.copyTitle")} aria-label={t("dialogs.syncProfile.copyAria")}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          </button>
        </dd>
        <dt>{t("dialogs.syncProfile.sourceLabel")}</dt>
        <dd>{sourceLabels[info.source] ?? info.source}</dd>
        <dt>{t("dialogs.syncProfile.engineLabel")}</dt>
        <dd>{info.engine === "api" ? `API HTTP (${info.apiUrl})` : t("dialogs.syncProfile.directDb")}</dd>
        {info.canonicalUrl && (
          <>
            <dt>{t("dialogs.syncProfile.dbLabel")}</dt>
            <dd><code>{info.canonicalUrl}</code></dd>
          </>
        )}
      </dl>

      {info.pendingConfirmation && (
        <p className="sync-profile-note">
          {t("dialogs.syncProfile.pendingNote")}
        </p>
      )}
      {switchPending && (
        <p className="sync-profile-note">
          {t("dialogs.syncProfile.switchPendingPrefix")} <code>{shortId(info.storedProfileId)}</code>. {t("dialogs.syncProfile.switchPendingSuffix")}
        </p>
      )}

      <div className="sync-profile-actions">
        <button type="button" id="sync-profile-scan" className="test-connection-btn" onClick={() => void handleScan()} disabled={busy !== ""}>
          <RefreshCw className={busy === "scan" ? "spinning" : ""} aria-hidden="true" />
          {busy === "scan" ? t("dialogs.syncProfile.scanning") : t("dialogs.syncProfile.scanButton")}
        </button>
        {info.source === "explicit" && (
          <button type="button" id="sync-profile-reset" className="test-connection-btn" onClick={() => void handleReset()} disabled={busy !== ""}>
            <Undo2 aria-hidden="true" />
            {t("dialogs.syncProfile.resetButton")}
          </button>
        )}
      </div>

      {profiles && profiles.length > 0 && (
        <ul className="sync-profile-list">
          {profiles.map((profile) => (
            <li key={profile.profileId} className={profile.primary ? "current" : ""}>
              <div className="sync-profile-list-copy">
                <span className="sync-profile-list-title">
                  <code title={profile.profileId}>{shortId(profile.profileId)}</code>
                  {profile.primary && <span className="sync-profile-badge">{t("dialogs.syncProfile.badgePrimary")}</span>}
                  {profile.current && <span className="sync-profile-badge">{t("dialogs.syncProfile.badgeCurrent")}</span>}
                  {!profile.primary && <span className="sync-profile-badge muted">{t("dialogs.syncProfile.badgeLegacy")}</span>}
                </span>
                <small>
                  {t("dialogs.syncProfile.statsLine", {
                    notes: profile.notes,
                    folders: profile.folders,
                    tags: profile.tags,
                    stickers: profile.stickers,
                    date: formatDate(profile.lastUpdatedAt, locale),
                  })}
                </small>
              </div>
              {!profile.primary && (
                <div className="sync-profile-list-actions">
                  <button type="button" id={`sync-profile-primary-${profile.profileId}`} className="test-connection-btn" onClick={() => handleMakePrimary(profile.profileId)} disabled={busy !== ""} title={t("dialogs.syncProfile.makePrimaryTitle")}>
                    <Crown className={busy === `primary-${profile.profileId}` ? "spinning" : ""} aria-hidden="true" />
                    {t("dialogs.syncProfile.makePrimaryBtn")}
                  </button>
                  <button type="button" id={`sync-profile-purge-${profile.profileId}`} className="test-connection-btn" onClick={() => handlePurge(profile)} disabled={busy !== ""} title={t("dialogs.syncProfile.purgeTitle")}>
                    <Trash2 className={busy === `purge-${profile.profileId}` ? "spinning" : ""} aria-hidden="true" />
                    {t("dialogs.syncProfile.purgeBtn")}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {feedback && (
        <div className={`status-feedback-box ${feedback.type}`} role="status">
          {feedback.type === "success" ? <CheckCircle2 aria-hidden="true" /> : <XCircle aria-hidden="true" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {confirmAction && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setConfirmAction(null)}>
          <div className="organization-dialog" role="dialog" aria-modal="true" aria-labelledby="sync-profile-confirm-title" style={{ maxWidth: 440 }}>
            <header>
              <Crown aria-hidden="true" style={{ color: confirmAction.danger ? "#ef4444" : "var(--accent)" }} />
              <h2 id="sync-profile-confirm-title">{confirmAction.title}</h2>
              <button type="button" onClick={() => setConfirmAction(null)} aria-label={t("common.close")} title={t("common.close")}><X aria-hidden="true" /></button>
            </header>
            <p style={{ marginTop: 12, marginBottom: 20, color: "var(--muted)", fontSize: 13, lineHeight: 1.5 }}>
              {confirmAction.message}
            </p>
            <footer>
              <button type="button" className="ghost" onClick={() => setConfirmAction(null)}>{t("common.cancel")}</button>
              <button
                type="button"
                style={{
                  background: confirmAction.danger ? "#dc2626" : "var(--accent)",
                  color: "#ffffff",
                  borderColor: confirmAction.danger ? "#b91c1c" : "var(--accent)",
                }}
                onClick={() => {
                  const action = confirmAction.onConfirm;
                  setConfirmAction(null);
                  action();
                }}
              >
                {confirmAction.confirmLabel}
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}
