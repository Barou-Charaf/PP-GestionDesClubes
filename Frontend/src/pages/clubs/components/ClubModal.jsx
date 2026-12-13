import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import '../club-workspace.css';

let openDialogs = 0;
let originalOverflow = '';

export default function ClubModal({ title, description, onClose, busy = false, wide = false, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    if (openDialogs++ === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    dialog.showModal();
    return () => {
      dialog.close();
      if (--openDialogs === 0) document.body.style.overflow = originalOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);

  return createPortal(
    <dialog ref={ref} className={`club-dialog ${wide ? 'club-dialog-wide' : ''}`} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); if (!busy) onClose(); }}>
      <header className="club-dialog-header">
        <div><p className="club-eyebrow">Club workspace</p><h2 id={titleId}>{title}</h2>{description && <p id={descriptionId}>{description}</p>}</div>
        <button type="button" className="club-icon-button" onClick={onClose} disabled={busy} aria-label={`Close ${title}`}><X size={20} /></button>
      </header>
      <div className="club-dialog-content">{children}</div>
    </dialog>, document.body,
  );
}
