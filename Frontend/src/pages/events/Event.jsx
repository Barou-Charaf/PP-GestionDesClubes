import { useMemo, useState } from "react";
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

import Header from '../landing/Components/Header';
import BigFooter from "../BigFooter";
import ImageViewer from "../../components/ImageViewer";

import {Contex} from "../../App"
import { useContext } from 'react';

export default function Event() {
  const { id : eventId } = useParams();// Get the eventId from the URL
  const {login}=useContext(Contex);
  const [previewIndex, setPreviewIndex] = useState(null);

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['event', eventId],
    queryFn: async () => {
      if (!eventId) {
        // If eventId is null/undefined, throw an error immediately to prevent the query
        // This usually happens if the route parameter isn't correctly configured
        throw new Error("Event ID is missing from the URL. Check your router configuration.");
      }
      try {
        const res = await axios.get(`http://localhost:8000/api/activities/${eventId}`);
        if (res.status === 404) {
          // If the API returns a 404, consider it a "not found" scenario
          throw new Error("Event not found.");
        }
        return res.data;
      } catch (err) {
        console.error("Error fetching event:", err); // Log the actual error
        // Re-throw the error so react-query can catch it and set isError to true
        throw new Error(err.response?.data?.message || err.message || "Failed to fetch event.");
      }
    },
    enabled: !!eventId, // Only run the query if eventId is a truthy value
    retry: 1, // Try fetching once more on failure
  });

  // Normalize image URLs similar to DisplayEventAnnounce
  const images = useMemo(() => {
    const toFullUrl = (img) => {
      if (typeof img === "string") {
        return img.startsWith("http") ? img : `http://localhost:8000${img.startsWith("/") ? "" : "/"}${img}`;
      }
      return null;
    };

    if (event && Array.isArray(event.images)) {
      return event.images.map(toFullUrl).filter(Boolean);
    }
    return [];
  }, [event]);


  return (
    <main>
      <section className="public-header-wrap">
        <Header login={login} />
      </section>

      <section
        className="public-detail"
      >
        {isLoading && (
          <p className="text-center text-gray-500 py-10">Loading event details…</p>
        )}

        {isError && (
          <p className="text-center text-red-500 py-10">
            Error: {error?.message || "An unexpected error occurred while fetching the event."}
            <br />
            Please ensure the event ID is valid and the API is running.
          </p>
        )}

        {!isLoading && !isError && event ? (
          <section>
            <div className="public-event-gallery">
              {images.length > 0 ? (
                // Limiting to 5 images for the grid layout (adjust if your design supports more)
                images.slice(0, 5).map((image, index) => (
                  <button key={index} type="button" className="public-gallery-trigger" onClick={() => setPreviewIndex(index)} aria-label={`Enlarge event image ${index + 1}`}>
                    <img src={image} alt={`${event.title}, image ${index + 1}`} />
                    <span className="public-image-hint" aria-hidden="true">⤢ View image</span>
                  </button>
                ))
              ) : (
                <div className="public-gallery-empty">
                  <p className="text-gray-500">No images available for this event.</p>
                </div>
              )}
            </div>

            <div className="public-detail-copy">
              <h1>{event.title}</h1>
              <p
                style={{ wordSpacing: '0.2rem' }}
                >{event.description}</p>
            </div>
          </section>
        ) : (
          // Only show "Event with that Id does not exist" if not loading, no error, and event is falsy
          !isLoading && !isError && (
            <h1 className="text-center text-gray-700 py-10">Event with that Id does not exist.</h1>
          )
        )}
      </section>

      {previewIndex !== null && <ImageViewer images={images} initialIndex={previewIndex} title={event?.title} onClose={() => setPreviewIndex(null)} />}
      <BigFooter />
    </main>
  );
}
