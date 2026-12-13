import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function ImageViewer({ images, initialIndex = 0, title = 'Image preview', onClose }) {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);
  const dialogRef = useRef(null);
  const viewportRef = useRef(null);
  const headingId = useId();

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

  const changeImage = step => {
    setIndex(current => (current + step + images.length) % images.length);
    setZoomed(false);
    setFailed(false);
    viewportRef.current?.scrollTo(0, 0);
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="image-viewer"
      aria-labelledby={headingId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => {
        // Arrow keys pan an enlarged image; otherwise they move through the gallery.
        if (!zoomed && images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          changeImage(event.key === 'ArrowRight' ? 1 : -1);
        }
      }}
    >
      <div className="image-viewer-panel">
        <header className="image-viewer-toolbar">
          <h2 id={headingId}>{title}</h2>
          <button type="button" className="image-viewer-close" onClick={onClose} aria-label="Close image preview">Close ✕</button>
          <div className="image-viewer-controls">
            {images.length > 1 && <button type="button" onClick={() => changeImage(-1)} aria-label="Previous full-size image">← Previous</button>}
            <span aria-live="polite">{index + 1} / {images.length}</span>
            {images.length > 1 && <button type="button" onClick={() => changeImage(1)} aria-label="Next full-size image">Next →</button>}
            <button type="button" disabled={failed} aria-pressed={zoomed} onClick={() => {
              setZoomed(value => !value);
              viewportRef.current?.scrollTo(0, 0);
            }}>{zoomed ? 'Fit to screen' : 'Zoom in'}</button>
          </div>
        </header>
        <div ref={viewportRef} className={`image-viewer-viewport ${zoomed ? 'is-zoomed' : ''}`} tabIndex={0} aria-label="Image; scroll to explore when zoomed">
          {failed ? <p className="image-viewer-error">This image could not be loaded.</p> : <img key={images[index]} src={images[index]} alt={`${title}, image ${index + 1}`} onError={() => setFailed(true)} />}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
