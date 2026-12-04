import React, { useEffect, useState } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

let openHandler = null;

/**
 * Opens an in-app confirmation modal styled to match the Rubber Hills Admin Panel.
 * Resolves to `true` if confirmed, `false` if cancelled.
 */
export function confirmDialog({
  title = 'Are you sure?',
  message = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
}) {
  if (!openHandler) {
    return Promise.resolve(window.confirm(message || title));
  }
  return new Promise((resolve) => {
    openHandler({ title, message, confirmLabel, cancelLabel, tone, resolve });
  });
}

export function ConfirmDialogHost() {
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    openHandler = setDialog;
    return () => {
      if (openHandler === setDialog) openHandler = null;
    };
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        dialog.resolve(false);
        setDialog(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog]);

  if (!dialog) return null;

  const close = (result) => {
    dialog.resolve(result);
    setDialog(null);
  };

  const isDanger = dialog.tone === 'danger';

  return (
    <div
      className="adm-modal-backdrop"
      role="presentation"
      onClick={() => close(false)}
    >
      <div
        className="adm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adm-confirm-title"
        aria-describedby="adm-confirm-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="adm-modal-close"
          onClick={() => close(false)}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="adm-modal-body">
          <div className={`adm-modal-icon is-${dialog.tone}`}>
            {isDanger ? <Trash2 size={22} /> : <AlertTriangle size={22} />}
          </div>
          <div className="adm-modal-copy">
            <h2 id="adm-confirm-title" className="adm-modal-title">
              {dialog.title}
            </h2>
            {dialog.message && (
              <p id="adm-confirm-desc" className="adm-modal-desc">
                {dialog.message}
              </p>
            )}
          </div>
        </div>

        <div className="adm-modal-actions">
          <button
            type="button"
            className="adm-btn adm-btn-ghost"
            onClick={() => close(false)}
            autoFocus
          >
            {dialog.cancelLabel}
          </button>
          <button
            type="button"
            className={`adm-btn ${isDanger ? 'adm-btn-danger' : 'adm-btn-primary'}`}
            onClick={() => close(true)}
          >
            {dialog.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
