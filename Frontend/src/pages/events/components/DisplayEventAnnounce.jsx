import { useState, useMemo } from "react";
import ImageViewer from "../../../components/ImageViewer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart as solidHeart } from "@fortawesome/free-solid-svg-icons";
import { faHeart as regularHeart } from "@fortawesome/free-regular-svg-icons";

export default function DisplayEventAnnounce({ event, clicked }) {
  const [current, setCurrent] = useState(0);
  const [liked, setLiked] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Normalize to an array of full image URLs
  const images = useMemo(() => {
    const toFullUrl = (img) => {
      if (typeof img === "string") {
        return img.startsWith("http")
          ? img
          : `http://localhost:8000${img.startsWith("/") ? "" : "/"}${img}`;
      }
      return null;
    };
    if (Array.isArray(event.images))
      return event.images.map(toFullUrl).filter(Boolean);
    if (typeof event.image === "string") return [toFullUrl(event.image)];
    return [];
  }, [event]);

  const hasMultiple = images.length > 1;
  const lastIndex = images.length - 1;

  const goNext = (e) => {
    e.stopPropagation();
    setCurrent((c) => (c === lastIndex ? 0 : c + 1));
  };
  const goPrev = (e) => {
    e.stopPropagation();
    setCurrent((c) => (c === 0 ? lastIndex : c - 1));
  };
  const toggleLike = (e) => {
    e.stopPropagation();
    setLiked((v) => !v);
  };

  return (
    <div
      className="public-card"
    >
      <div className="public-card-media">
        <button
          onClick={toggleLike}
          aria-label={liked ? "Unlike" : "Like"}
          aria-pressed={liked}
          className="absolute top-2 right-2 text-2xl p-1 focus:outline-none z-10"
        >
          <FontAwesomeIcon
            icon={liked ? solidHeart : regularHeart}
            className={liked ? "text-red-500" : "text-red-400"}
          />
        </button>

        {images.length > 0 ? (
          <button type="button" className="public-image-trigger" onClick={() => setPreviewOpen(true)} aria-label={`Enlarge image for ${event.title}`}>
            <img src={images[current]} alt={`${event.title}, image ${current + 1}`} />
            <span className="public-image-hint" aria-hidden="true">⤢ View image</span>
          </button>
        ) : (
          <div className="public-card-placeholder bg-gray-300 flex items-center justify-center text-gray-600">
            No Image Available
          </div>
        )}

        {hasMultiple && (
          <>
            <button
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute top-1/2 left-2 -translate-y-1/2 bg-violet-400 text-white rounded-full p-2 hover:bg-violet-500 z-10"
            >
              ‹
            </button>
            <button
              onClick={goNext}
              aria-label="Next image"
              className="absolute top-1/2 right-2 -translate-y-1/2 bg-violet-400 text-white rounded-full p-2 hover:bg-violet-500 z-10"
            >
              ›
            </button>
            <div className="absolute bottom-2 right-2 flex flex-wrap justify-end gap-1 max-w-[calc(100%-1rem)] z-10">
              {images.map((_, idx) => (
                <button
                  type="button"
                  aria-label={`Show image ${idx + 1}`}
                  aria-pressed={idx === current}
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrent(idx);
                  }}
                  className={`w-6 h-6 rounded-full cursor-pointer border border-white ${
                    idx === current ? "bg-violet-600" : "bg-violet-300/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Keep navigation separate from the full-size image preview. */}
      <h3><button className="public-card-title" onClick={() => clicked?.(event.id)}>{event.title}</button></h3>

      {/* Multi-line clamp + break any super-long word, then ellipsize */}
      <p
        className="text-[.8rem] text-gray-500 overflow-hidden break-words"
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 1,
          WebkitBoxOrient: "vertical",
          wordBreak: "break-all",
        }}
      >
        {event.description}
      </p>
      {previewOpen && <ImageViewer images={images} initialIndex={current} title={event.title} onClose={() => setPreviewOpen(false)} />}
    </div>
  );
}
