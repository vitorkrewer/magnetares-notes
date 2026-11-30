import { Cloud, GitMerge, Laptop, RefreshCw, X } from "lucide-react";
import { SyncConflict } from "./types";
import { useI18n } from "../i18n";

type ConflictDialogProps = {
  conflicts: SyncConflict[];
  onResolve: (noteId: string, resolution: "local" | "remote" | "merge") => Promise<void>;
  onClose: () => void;
};

export function ConflictDialog({ conflicts, onResolve, onClose }: ConflictDialogProps) {
  const { t } = useI18n();
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="conflict-dialog" role="dialog" aria-modal="true" aria-labelledby="conflict-dialog-title">
        <header className="conflict-dialog-header">
          <div>
            <span className="eyebrow">{t("dialogs.conflict.eyebrow")}</span>
            <h2 id="conflict-dialog-title">{t("dialogs.conflict.title")}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t("common.close")} title={t("common.close")}>
            <X aria-hidden="true" />
          </button>
        </header>
        <p className="conflict-dialog-intro">{t("dialogs.conflict.intro")}</p>
        <div className="conflict-list">
          {conflicts.map((conflict) => (
            <article className="conflict-card" key={conflict.noteId}>
              <h3>{conflict.localTitle || conflict.remoteTitle || t("dialogs.conflict.untitled")}</h3>
              <div className="conflict-versions">
                <section>
                  <div className="conflict-version-title"><Laptop aria-hidden="true" /> {t("dialogs.conflict.thisDevice")}</div>
                  <p>{conflict.localBodyText || t("dialogs.conflict.noText")}</p>
                  <button type="button" onClick={() => void onResolve(conflict.noteId, "local")}>
                    {t("dialogs.conflict.keepLocal")}
                  </button>
                </section>
                <section>
                  <div className="conflict-version-title"><Cloud aria-hidden="true" /> {t("dialogs.conflict.cloudRevision", { rev: conflict.remoteRevision })}</div>
                  <p>{conflict.remoteBodyText || t("dialogs.conflict.noText")}</p>
                  <button type="button" className="primary" onClick={() => void onResolve(conflict.noteId, "remote")}>
                    {t("dialogs.conflict.useCloud")}
                  </button>
                </section>
              </div>
              <div className="conflict-merge-action">
                <div className="conflict-merge-icon" aria-hidden="true">
                  <GitMerge aria-hidden="true" />
                </div>
                <div className="conflict-merge-copy">
                  <strong>{t("dialogs.conflict.mergeTitle")}</strong>
                  <span>{t("dialogs.conflict.mergeDesc")}</span>
                </div>
                <button type="button" className="merge" onClick={() => void onResolve(conflict.noteId, "merge")}>
                  <GitMerge aria-hidden="true" />
                  {t("dialogs.conflict.mergeButton")}
                </button>
              </div>
            </article>
          ))}
        </div>
        <footer className="conflict-dialog-footer">
          <RefreshCw aria-hidden="true" />
          <span>{t("dialogs.conflict.footer")}</span>
        </footer>
      </div>
    </div>
  );
}
