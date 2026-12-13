import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function ImageViewer({ images, initialIndex = 0, title = 'Image preview', onClose }) {
  const [failed, setFailed] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="image-viewer"
      aria-label={title}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <button type="button" className="image-viewer-close" onClick={onClose} aria-label="Close image preview">✕</button>
      {failed ? <p role="alert" className="image-viewer-error">This image could not be loaded.</p> : <img src={images[initialIndex]} alt={title} onError={() => setFailed(true)} />}
    </dialog>,
    document.body,
  );
}
