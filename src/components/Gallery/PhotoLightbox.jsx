import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import './Gallery.css';

/**
 * Full-screen photo viewer.
 * Arrow keys / swipe move between photos; Esc, the ✕ button or a click on the
 * dark background closes it, and focus goes back to the photo that opened it.
 */
export default function PhotoLightbox({ photos, index, title, subtitle, onClose, onNavigate }) {
  const closeRef = useRef(null);
  const touchX = useRef(null);
  const count = photos.length;
  const photo = photos[index];

  const go = (dir) => onNavigate((index + dir + count) % count);

  useEffect(() => {
    const opener = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      if (opener && typeof opener.focus === 'function') opener.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && count > 1) onNavigate((index + 1) % count);
      else if (e.key === 'ArrowLeft' && count > 1) onNavigate((index - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onClose, onNavigate]);

  // Load the next and previous photos early so moving between them is instant
  useEffect(() => {
    if (count < 2) return;
    [photos[(index + 1) % count], photos[(index - 1 + count) % count]].forEach((p) => {
      const img = new Image();
      img.src = p.src;
    });
  }, [index, count, photos]);

  if (!photo) return null;

  return createPortal(
    <div
      className="plb-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} photos` : 'Photo viewer'}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null || count < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="plb-top">
        <div className="plb-heading">
          {subtitle && <span className="plb-subtitle">{subtitle}</span>}
          {title && <span className="plb-title">{title}</span>}
        </div>
        <span className="plb-count" aria-live="polite">
          {index + 1} / {count}
        </span>
        <button ref={closeRef} type="button" className="plb-btn plb-close" onClick={onClose} aria-label="Close photo viewer">
          <X size={24} />
        </button>
      </div>

      <figure className="plb-figure" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img key={photo.src} src={photo.src} alt={photo.alt || photo.caption || ''} className="plb-img" />
        {photo.caption && <figcaption className="plb-caption">{photo.caption}</figcaption>}
      </figure>

      {count > 1 && (
        <>
          <button type="button" className="plb-btn plb-nav plb-prev" onClick={() => go(-1)} aria-label="Previous photo">
            <ChevronLeft size={28} />
          </button>
          <button type="button" className="plb-btn plb-nav plb-next" onClick={() => go(1)} aria-label="Next photo">
            <ChevronRight size={28} />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}
