import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Header from '../landing/Components/Header';
import BigFooter from '../BigFooter';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

import {Contex} from "../../App"
import { useContext, useState } from 'react';
import ImageViewer from '../../components/ImageViewer';

export default function Announcement() {
  const { id } = useParams();
  const {login} = useContext(Contex);
  const [previewIndex, setPreviewIndex] = useState(null);

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['announcement', id],
    queryFn: async () => {
      const res = await axios.get(
        `http://localhost:8000/api/announcements/${id}`,
        { headers: { 'Content-Type': 'application/json' } }
      );
      // Extract the announcement object (or undefined if missing)
      const raw = Object.values(res.data)[0];
      if (!raw || typeof raw !== 'object') {
        return null;
      }
      return {
        ...raw,
        images: raw.image ? [raw.image.startsWith('http') ? raw.image : `http://localhost:8000${raw.image.startsWith('/') ? '' : '/'}${raw.image}`] : [],
      };
    },
    enabled: !!id,
    // don't throw on 404: let us handle `null`
    retry: false,
  });

  return (
    <main>
      <section className="public-header-wrap">
        <Header login={login} />
      </section>

      <section className="public-detail">
        {isLoading ? (
          <div className="public-status">
            <FontAwesomeIcon icon={faSpinner} spin size="2x" aria-label="Loading announcement" />
          </div>
        ) : isError ? (
          <p className="public-status">Error loading announcement: {error.message}</p>
        ) : event ? (
          <>
            <div className="flex w-full h-full justify-center items-center">
              {event.images.map((image, idx) => (
                <button key={idx} type="button" className="public-announcement-trigger" onClick={() => setPreviewIndex(idx)} aria-label={`Enlarge announcement image ${idx + 1}`}>
                  <img src={image} alt={`${event.title}, image ${idx + 1}`} className="public-announcement-image" />
                  <span className="public-image-hint" aria-hidden="true">⤢ View image</span>
                </button>
              ))}
            </div>

            <div className="public-detail-copy">
              <h1>
                {event.title}
              </h1>
              <p style={{ wordSpacing: '0.2rem' }}>
                {event.description}
              </p>
            </div>
          </>
        ) : (
          <h1 className="text-center text-gray-600 py-20">
            Announcement with that ID does not exist.
          </h1>
        )}
      </section>

      {previewIndex !== null && <ImageViewer images={event.images} initialIndex={previewIndex} title={event.title} onClose={() => setPreviewIndex(null)} />}
      <BigFooter />
    </main>
  );
}
