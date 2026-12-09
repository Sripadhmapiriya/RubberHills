import React, { useMemo, useState } from 'react';
import { ArrowRight, Camera } from 'lucide-react';
import GalleryHeading from './GalleryHeading';
import PhotoLightbox from './PhotoLightbox';
import { cleanAlbums } from './photoUtils';
import './Gallery.css';

// Coloured "paper" layers peeking out behind each album cover
const STACKS = [
  ['#FFD21C', '#DFF0C9'],
  ['#F4C7B3', '#FFF7D1'],
  ['#D9CFF0', '#DFF0C9'],
];

const day = (d) => String(d.getDate());
const month = (d) => d.toLocaleString('en-IN', { month: 'short' }).toUpperCase();
const longDate = (d) => d.toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * "Celebrations & Events" photo albums.
 * Renders nothing at all until at least one album has photos.
 */
export default function EventAlbums({ id, pill, title, subtitle, albums: rawAlbums }) {
  const albums = useMemo(() => cleanAlbums(rawAlbums), [rawAlbums]);
  // School-year tabs, newest first (albums without a date join the newest year)
  const years = useMemo(() => [...new Set(albums.map((a) => a.year).filter(Boolean))], [albums]);
  const [year, setYear] = useState(null);
  const [open, setOpen] = useState(null); // { album, index }

  if (albums.length === 0) return null;

  const activeYear = years.includes(year) ? year : years[0];
  const shown = years.length > 1 ? albums.filter((a) => (a.year || years[0]) === activeYear) : albums;

  return (
    <section id={id} className="pg-section ea-section" aria-label={title}>
      <div className="container">
        <GalleryHeading pill={pill} title={title} subtitle={subtitle} />

        {years.length > 1 && (
          <div className="ea-years" role="group" aria-label="School year">
            {years.map((y) => (
              <button key={y} type="button" className={`ea-year ${y === activeYear ? 'is-active' : ''}`} aria-pressed={y === activeYear} onClick={() => setYear(y)}>
                {y}
              </button>
            ))}
          </div>
        )}

        <div className={`ea-grid ${shown.length < 3 ? `is-${shown.length}` : ''}`}>
          {shown.map((album, i) => {
            const cover = album.photos[0];
            const [back, mid] = STACKS[i % STACKS.length];
            return (
              <article key={album.key} className="ea-card">
                <button type="button" className="ea-cover" onClick={() => setOpen({ album, index: 0 })} aria-label={`Open ${album.title} album, ${album.photos.length} photos`}>
                  <span className="ea-paper ea-paper-back" style={{ background: back }} aria-hidden="true" />
                  <span className="ea-paper ea-paper-mid" style={{ background: mid }} aria-hidden="true" />
                  <span className="ea-frame">
                    <img src={cover.src} alt={cover.alt || ''} loading="lazy" decoding="async" style={cover.objectPosition ? { objectPosition: cover.objectPosition } : undefined} />
                  </span>
                  {album.date && (
                    <span className="ea-date" aria-hidden="true">
                      <span className="ea-date-day">{day(album.date)}</span>
                      <span className="ea-date-month">{month(album.date)}</span>
                    </span>
                  )}
                  <span className="ea-count">
                    <Camera size={14} aria-hidden="true" />
                    {album.photos.length} {album.photos.length === 1 ? 'photo' : 'photos'}
                  </span>
                </button>
                <div className="ea-body">
                  <h3 className="ea-title">{album.title}</h3>
                  {album.date && <p className="ea-when">{longDate(album.date)}</p>}
                  {album.description && <p className="ea-desc">{album.description}</p>}
                  {/* Same action as the cover; kept out of the Tab order so keyboard users stop once per album */}
                  <button type="button" className="ea-open" tabIndex={-1} aria-hidden="true" onClick={() => setOpen({ album, index: 0 })}>
                    Open album <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {open && (
        <PhotoLightbox
          photos={open.album.photos}
          index={open.index}
          title={open.album.title}
          subtitle={open.album.date ? longDate(open.album.date) : ''}
          onClose={() => setOpen(null)}
          onNavigate={(index) => setOpen((o) => ({ ...o, index }))}
        />
      )}
    </section>
  );
}
