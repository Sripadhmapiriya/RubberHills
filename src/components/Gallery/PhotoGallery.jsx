import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import GalleryHeading from './GalleryHeading';
import PhotoLightbox from './PhotoLightbox';
import { cleanPhotos, collageSpans, usePhoneLayout } from './photoUtils';
import './Gallery.css';

const LIMIT = { computer: 9, phone: 5 };

/**
 * "Activities in Action" photo collage.
 * Renders nothing at all until at least one photo has been added in /admin.
 *
 * photos: saved photos ({ src, alt, caption, objectPosition, area })
 * areas:  activity cards ([{ label, color, bg }]) – a photo's `area` is an index into this list
 */
export default function PhotoGallery({ id, pill, title, subtitle, photos: rawPhotos, areas = [] }) {
  const photos = useMemo(() => cleanPhotos(rawPhotos).map((p) => ({ ...p, tag: areas[p.area] || null })), [rawPhotos, areas]);
  const phone = usePhoneLayout();
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(null); // index into `shown`

  // Filter chips: one per activity area that has photos (only when there is something to choose)
  const chips = useMemo(() => {
    const counts = new Map();
    photos.forEach((p) => p.tag && counts.set(p.area, (counts.get(p.area) || 0) + 1));
    const untagged = photos.some((p) => !p.tag);
    if (counts.size === 0 || (counts.size === 1 && !untagged)) return [];
    return [...counts.entries()].sort((a, b) => a[0] - b[0]).map(([area, n]) => ({ area, n, ...areas[area] }));
  }, [photos, areas]);

  const activeFilter = chips.some((c) => c.area === filter) ? filter : 'all';
  const shown = activeFilter === 'all' ? photos : photos.filter((p) => p.area === activeFilter);
  const limit = phone ? LIMIT.phone : LIMIT.computer;
  const visible = expanded ? shown : shown.slice(0, limit);
  const hidden = shown.length - visible.length;

  if (photos.length === 0) return null;

  const layout = visible.length === 1 ? 'single' : visible.length === 2 ? 'pair' : visible.length === 3 ? 'trio' : 'collage';
  const spans = layout === 'collage' ? collageSpans(visible.length, phone) : [];

  const pick = (value) => {
    setFilter(value);
    setExpanded(false);
  };

  return (
    <section id={id} className="pg-section" aria-label={title}>
      <div className="container">
        <GalleryHeading pill={pill} title={title} subtitle={subtitle}>
          <span className="pg-hand">tap a photo to see it bigger!</span>
        </GalleryHeading>

        {chips.length > 0 && (
          <div className="pg-chips" role="group" aria-label="Show photos from">
            <button type="button" className={`pg-chip ${activeFilter === 'all' ? 'is-active' : ''}`} aria-pressed={activeFilter === 'all'} onClick={() => pick('all')}>
              All <span className="pg-chip-n">{photos.length}</span>
            </button>
            {chips.map((c) => (
              <button
                key={c.area}
                type="button"
                className={`pg-chip ${activeFilter === c.area ? 'is-active' : ''}`}
                style={{ '--chip-bg': c.bg, '--chip-dot': c.color }}
                aria-pressed={activeFilter === c.area}
                onClick={() => pick(c.area)}
              >
                <span className="pg-chip-dot" aria-hidden="true" />
                {c.label} <span className="pg-chip-n">{c.n}</span>
              </button>
            ))}
          </div>
        )}

        <div className={`pg-grid is-${layout}`}>
          {visible.map((p, i) => (
            <button
              key={`${p.src}-${i}`}
              type="button"
              className={`pg-tile ${i === 0 ? 'is-lead' : ''}`}
              style={spans[i] ? { gridColumn: `span ${spans[i].col}`, gridRow: `span ${spans[i].row}` } : undefined}
              onClick={() => setOpen(i)}
              aria-label={`Open photo${p.caption ? `: ${p.caption}` : ''}`}
            >
              <img
                src={p.src}
                alt={p.alt || p.caption || ''}
                loading="lazy"
                decoding="async"
                style={p.objectPosition ? { objectPosition: p.objectPosition } : undefined}
              />
              {(p.tag || p.caption) && (
                <span className="pg-tile-labels">
                  {p.tag && (
                    <span className="pg-tag" style={{ '--chip-bg': p.tag.bg, '--chip-dot': p.tag.color }}>
                      {p.tag.label}
                    </span>
                  )}
                  {p.caption && <span className="pg-caption">{p.caption}</span>}
                </span>
              )}
            </button>
          ))}
        </div>

        {(hidden > 0 || expanded) && shown.length > limit && (
          <div className="pg-more">
            <button type="button" className="pg-more-btn" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
              {expanded ? 'Show fewer photos' : `Show all ${shown.length} photos`}
              {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>
        )}
      </div>

      {open !== null && (
        <PhotoLightbox
          photos={shown}
          index={Math.min(open, shown.length - 1)}
          title={title}
          onClose={() => setOpen(null)}
          onNavigate={setOpen}
        />
      )}
    </section>
  );
}
