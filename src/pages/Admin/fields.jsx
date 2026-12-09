import React, { useRef, useState } from 'react';
import {
  Upload,
  RotateCcw,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  Loader2,
  ImageOff,
} from 'lucide-react';
import { cms } from '../../content/cmsApi';
import { confirmDialog } from './ConfirmDialog';

/* ------------------------------------------------------------------ */
/* Layout pieces                                                       */
/* ------------------------------------------------------------------ */

export function SectionCard({ title, description, children, actions }) {
  return (
    <section className="adm-card">
      <header className="adm-card-head">
        <div>
          <h2 className="adm-card-title">{title}</h2>
          {description && <p className="adm-card-desc">{description}</p>}
        </div>
        {actions && <div className="adm-card-actions">{actions}</div>}
      </header>
      <div className="adm-card-body">{children}</div>
    </section>
  );
}

export function FieldGrid({ children, cols = 2 }) {
  return <div className={`adm-grid adm-grid-${cols}`}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Text inputs                                                         */
/* ------------------------------------------------------------------ */

export function TextField({ label, value, onChange, placeholder, hint, type = 'text', maxLength = 300, required }) {
  const id = useRef(`f-${Math.random().toString(36).slice(2, 9)}`).current;
  return (
    <div className="adm-field">
      <label htmlFor={id} className="adm-label">
        {label}
        {required && <span className="adm-req">*</span>}
      </label>
      <input
        id={id}
        type={type}
        className="adm-input"
        value={value ?? ''}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

export function TextArea({ label, value, onChange, placeholder, hint, rows = 3, maxLength = 1200 }) {
  const id = useRef(`f-${Math.random().toString(36).slice(2, 9)}`).current;
  const length = (value || '').length;
  return (
    <div className="adm-field">
      <label htmlFor={id} className="adm-label">
        {label}
        <span className="adm-count">
          {length}/{maxLength}
        </span>
      </label>
      <textarea
        id={id}
        className="adm-input adm-textarea"
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

export function SelectField({ label, value, onChange, options, hint }) {
  const id = useRef(`f-${Math.random().toString(36).slice(2, 9)}`).current;
  return (
    <div className="adm-field">
      <label htmlFor={id} className="adm-label">
        {label}
      </label>
      <select id={id} className="adm-input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && <p className="adm-hint">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Image upload                                                        */
/* ------------------------------------------------------------------ */

const POSITIONS = [
  { value: '', label: 'Centre (default)' },
  { value: 'center top', label: 'Top' },
  { value: 'center 25%', label: 'Upper' },
  { value: 'center center', label: 'Middle' },
  { value: 'center 75%', label: 'Lower' },
  { value: 'center bottom', label: 'Bottom' },
];

/**
 * Upload / replace / reset an image.
 * value: { src, alt, objectPosition }  defaultValue: same shape (for "Use original")
 */
export function ImageField({
  label,
  hint,
  value,
  defaultValue,
  onChange,
  notify,
  onUploaded,
  showAlt = true,
  showPosition = true,
  allowRemove = false,
  compact = false,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [broken, setBroken] = useState(false);
  const v = value || { src: '', alt: '', objectPosition: '' };
  const isDefault = defaultValue && v.src === defaultValue.src;

  const pick = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
      notify?.('error', 'Please choose a JPG, PNG, WEBP or GIF image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      notify?.('error', 'That image is larger than 10 MB. Please choose a smaller photo.');
      return;
    }
    setBusy(true);
    try {
      const res = await cms.upload(file, 'image');
      setBroken(false);
      onUploaded?.(res.url);
      onChange({ ...v, src: res.url });
      notify?.('success', 'Image uploaded. Remember to save your changes.');
    } catch (err) {
      notify?.('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`adm-image-field ${compact ? 'is-compact' : ''}`}>
      <div className="adm-image-preview">
        {v.src && !broken ? (
          <img
            src={v.src}
            alt={v.alt || ''}
            style={{ objectPosition: v.objectPosition || undefined }}
            onError={() => setBroken(true)}
            onLoad={() => setBroken(false)}
          />
        ) : (
          <div className="adm-image-empty">
            <ImageOff size={26} />
            <span>{broken ? 'Image not found' : 'No image'}</span>
          </div>
        )}
        {busy && (
          <div className="adm-image-busy">
            <Loader2 size={26} className="adm-spin" />
          </div>
        )}
        {!isDefault && defaultValue && <span className="adm-image-tag">Custom</span>}
      </div>

      <div className="adm-image-meta">
        {label && <p className="adm-image-label">{label}</p>}
        {hint && <p className="adm-hint">{hint}</p>}

        <div className="adm-btn-row">
          <button type="button" className="adm-btn adm-btn-soft" onClick={pick} disabled={busy}>
            <Upload size={15} />
            {v.src ? 'Replace' : 'Upload'}
          </button>
          {defaultValue && !isDefault && (
            <button
              type="button"
              className="adm-btn adm-btn-ghost"
              onClick={() => onChange({ ...defaultValue })}
              disabled={busy}
              title="Go back to the original photo"
            >
              <RotateCcw size={15} />
              Use original
            </button>
          )}
          {allowRemove && v.src && (
            <button type="button" className="adm-btn adm-btn-ghost adm-danger" onClick={() => onChange({ ...v, src: '' })} disabled={busy}>
              <Trash2 size={15} />
              Remove
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={handleFile} />

        {(showAlt || showPosition) && (
          <div className="adm-image-extra">
            {showAlt && (
              <TextField
                label="Description (for screen readers & Google)"
                value={v.alt}
                maxLength={220}
                onChange={(alt) => onChange({ ...v, alt })}
              />
            )}
            {showPosition && (
              <SelectField
                label="Focus of the photo"
                value={v.objectPosition || ''}
                options={POSITIONS.some((p) => p.value === (v.objectPosition || '')) ? POSITIONS : [...POSITIONS, { value: v.objectPosition, label: `Custom (${v.objectPosition})` }]}
                onChange={(objectPosition) => onChange({ ...v, objectPosition })}
                hint="Which part stays visible when the photo is cropped."
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Several photos at once (drag & drop or pick)                        */
/* ------------------------------------------------------------------ */

const IMAGE_TYPES = /^image\/(jpeg|png|webp|gif)$/;

/**
 * Uploads the chosen photos one after another and hands back their addresses
 * with onAdd(urls) once they are all done.
 */
export function MultiPhotoUpload({ onAdd, notify, onUploaded, remaining = 60 }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null); // { done, total }
  const [dragging, setDragging] = useState(false);
  const full = remaining <= 0;

  const uploadAll = async (fileList) => {
    const all = [...(fileList || [])];
    const files = all.filter((f) => IMAGE_TYPES.test(f.type) && f.size <= 10 * 1024 * 1024);
    if (files.length < all.length) notify?.('error', 'Some files were skipped: only JPG, PNG, WEBP or GIF photos up to 10 MB can be added.');
    if (!files.length) return;
    if (files.length > remaining) notify?.('error', `Only ${remaining} more photo${remaining === 1 ? '' : 's'} can be added here.`);
    const queue = files.slice(0, remaining);

    const urls = [];
    setProgress({ done: 0, total: queue.length });
    for (const [i, file] of queue.entries()) {
      try {
        const res = await cms.upload(file, 'image');
        onUploaded?.(res.url);
        urls.push(res.url);
      } catch (err) {
        notify?.('error', `${file.name}: ${err.message}`);
        if (err.status === 401) break;
      }
      setProgress({ done: i + 1, total: queue.length });
    }
    setProgress(null);
    if (urls.length) {
      onAdd(urls);
      notify?.('success', `${urls.length} photo${urls.length === 1 ? '' : 's'} added. Remember to save your changes.`);
    }
  };

  const busy = progress !== null;
  return (
    <div
      className={`adm-dropzone ${dragging ? 'is-dragging' : ''} ${busy ? 'is-busy' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy && !full) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!busy && !full) uploadAll(e.dataTransfer.files);
      }}
    >
      {busy ? (
        <>
          <Loader2 size={24} className="adm-spin" />
          <span className="adm-dropzone-text">
            Uploading photo {Math.min(progress.done + 1, progress.total)} of {progress.total}…
          </span>
        </>
      ) : full ? (
        <span className="adm-dropzone-text">This list is full. Remove a photo to add another.</span>
      ) : (
        <>
          <Upload size={24} />
          <span className="adm-dropzone-text">Drop photos here, or</span>
          <button type="button" className="adm-btn adm-btn-soft" onClick={() => inputRef.current?.click()}>
            Choose photos
          </button>
          <span className="adm-hint">Several at once · JPG, PNG, WEBP · big photos are resized automatically</span>
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        hidden
        onChange={(e) => {
          const files = e.target.files;
          uploadAll(files).finally(() => {
            e.target.value = '';
          });
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Repeatable list (founders, teachers, slides …)                      */
/* ------------------------------------------------------------------ */

export function ListEditor({
  items,
  onChange,
  renderItem,
  itemTitle,
  newItem,
  addLabel = 'Add',
  minItems = 0,
  maxItems = 50,
  emptyText = 'Nothing added yet.',
  fixed = false,
  hideAdd = false,
}) {
  const update = (i, next) => onChange(items.map((it, idx) => (idx === i ? next : it)));
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const copy = [...items];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  };

  return (
    <div className="adm-list">
      {items.length === 0 && <div className="adm-list-empty">{emptyText}</div>}
      {items.map((item, i) => (
        <div className="adm-list-item" key={i}>
          <div className="adm-list-head">
            <span className="adm-list-num">{i + 1}</span>
            <span className="adm-list-title">{itemTitle(item, i)}</span>
            {!fixed && (
              <div className="adm-list-tools">
                <button type="button" className="adm-icon-btn" onClick={() => move(i, -1)} disabled={i === 0} title="Move up" aria-label="Move up">
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="adm-icon-btn"
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  title="Move down"
                  aria-label="Move down"
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className="adm-icon-btn adm-danger"
                  onClick={async () => {
                    const ok = await confirmDialog({
                      title: `Remove "${itemTitle(item, i)}"?`,
                      message: 'You can still discard this change before saving.',
                      confirmLabel: 'Remove',
                      cancelLabel: 'Cancel',
                      tone: 'danger',
                    });
                    if (ok) remove(i);
                  }}
                  disabled={items.length <= minItems}
                  title={items.length <= minItems ? `At least ${minItems} needed` : 'Remove'}
                  aria-label="Remove"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>
          <div className="adm-list-body">{renderItem(item, (next) => update(i, next), i)}</div>
        </div>
      ))}
      {!fixed && !hideAdd && items.length < maxItems && (
        <button type="button" className="adm-btn adm-btn-add" onClick={() => onChange([...items, newItem()])}>
          <Plus size={16} />
          {addLabel}
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Checkbox / switch                                                   */
/* ------------------------------------------------------------------ */

export function SwitchField({ label, hint, checked, onChange, disabled }) {
  return (
    <label className={`adm-switch ${disabled ? 'is-disabled' : ''}`}>
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span className="adm-switch-track" aria-hidden="true">
        <span className="adm-switch-thumb" />
      </span>
      <span className="adm-switch-text">
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}

/** One item per line ↔ array of strings. */
export function LinesField({ label, value, onChange, hint, rows = 4, maxLength = 2000 }) {
  return (
    <TextArea
      label={label}
      hint={hint || 'Write one item per line.'}
      rows={rows}
      maxLength={maxLength}
      value={(value || []).join('\n')}
      onChange={(text) => onChange(text.split('\n'))}
    />
  );
}
