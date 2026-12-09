import { useEffect, useState } from 'react';
import { safeHref } from '../../content/SiteContentContext';

const str = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/**
 * Photos saved in /admin → only well-formed ones with a safe image address.
 * A broken or half-filled entry is skipped, never shown as an empty frame.
 */
export function cleanPhotos(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((p) => p && typeof p === 'object' && safeHref(p.src, '') !== '')
    .map((p) => ({
      src: safeHref(p.src, ''),
      alt: str(p.alt, 220),
      caption: str(p.caption, 120),
      objectPosition: str(p.objectPosition, 40),
      area: /^\d+$/.test(String(p.area ?? '')) ? Number(p.area) : null,
    }));
}

/** 'YYYY-MM-DD' → Date (local time) or null. */
export function parseDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Indian school year (June – May): 14 Nov 2026 → "2026–27". */
export function schoolYear(date) {
  if (!date) return '';
  const start = date.getMonth() >= 5 ? date.getFullYear() : date.getFullYear() - 1;
  return `${start}–${String((start + 1) % 100).padStart(2, '0')}`;
}

/** Albums with at least one photo, newest first. */
export function cleanAlbums(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((a) => a && typeof a === 'object')
    .map((a, i) => {
      const date = parseDate(a.date);
      return {
        key: str(a.id, 40) || `album-${i}`,
        title: str(a.title, 80) || 'School event',
        description: str(a.description, 200),
        date,
        year: schoolYear(date),
        photos: cleanPhotos(a.photos),
        order: i,
      };
    })
    .filter((a) => a.photos.length > 0)
    .sort((a, b) => (b.date?.getTime() ?? -Infinity) - (a.date?.getTime() ?? -Infinity) || a.order - b.order);
}

/**
 * Tile sizes for the photo collage (4 columns on a computer, 2 on a phone).
 * The first photo is big; the rest fill in around it with no gaps left over.
 */
export function collageSpans(count, phone) {
  if (count <= 0) return [];
  if (phone) {
    const spans = [{ col: 2, row: 2 }];
    for (let i = 1; i < count; i++) spans.push({ col: 1, row: 1 });
    if (count > 1 && (count - 1) % 2 === 1) spans[count - 1] = { col: 2, row: 1 };
    return spans;
  }
  const spans = [{ col: 2, row: 2 }];
  const rest = count - 1;
  const beside = Math.min(rest, 4);
  if (beside === 1) spans.push({ col: 2, row: 2 });
  else if (beside === 2) spans.push({ col: 1, row: 2 }, { col: 1, row: 2 });
  else if (beside === 3) spans.push({ col: 1, row: 2 }, { col: 1, row: 1 }, { col: 1, row: 1 });
  else if (beside === 4) spans.push(...Array.from({ length: 4 }, () => ({ col: 1, row: 1 })));
  let left = rest - beside;
  while (left > 0) {
    const inRow = Math.min(left, 4);
    const row = { 1: [4], 2: [2, 2], 3: [2, 1, 1], 4: [1, 1, 1, 1] }[inRow];
    spans.push(...row.map((col) => ({ col, row: 1 })));
    left -= inRow;
  }
  return spans;
}

/** true while the screen is phone-sized. */
export function usePhoneLayout(query = '(max-width: 640px)') {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatch(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return match;
}
