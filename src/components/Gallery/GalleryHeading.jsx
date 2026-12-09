import React from 'react';
import PillBadge from '../Shared/PillBadge';
import DoodleUnderline from '../Shared/DoodleUnderline';

/** Section header shared by the photo gallery and event albums; the last word gets the yellow underline. */
export default function GalleryHeading({ pill, title, subtitle, children }) {
  const words = String(title || '').trim().split(/\s+/);
  const last = words.pop();
  return (
    <div className="pg-header">
      {pill && <PillBadge text={pill} className="pg-pill" />}
      <h2 className="pg-title">
        {words.length > 0 && `${words.join(' ')} `}
        <span className="pg-title-highlight">
          {last}
          <DoodleUnderline className="pg-title-underline" />
        </span>
      </h2>
      {subtitle && <p className="pg-subtitle">{subtitle}</p>}
      {children}
    </div>
  );
}
