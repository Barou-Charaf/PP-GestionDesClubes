import React, { useState, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import Header from '../landing/Components/Header';
import BigFooter from '../BigFooter';
import DisplayEventAnnounce from './components/DisplayEventAnnounce';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

import { Contex } from "../../App";

export default function Allevents() {
  const navigate = useNavigate();
  const { login } = useContext(Contex);
  const [searchTerm, setSearchTerm] = useState('');

  const {
    data: events,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['activities', searchTerm],
    queryFn: async () => {
      const res = await axios.get(`http://localhost:8000/api/activities`, {
        params: { search: searchTerm }
      });
      return res.data.data ?? [];
    },
  });

  const handelEventClick = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  return (
    <>
      <section className="public-header-wrap">
        <Header login={login} />
      </section>

      <main className="public-list-main">
        <div className="public-container">
        
        {/* Search Input */}
        <div className="public-search">
          <input
            onChange={(e) => setSearchTerm(e.target.value)}
            type="text"
            placeholder='Search Event By Name'
            aria-label="Search events"
          />
        </div>

        <div className="public-results">
          {isLoading && (
            <div className="public-status">
              <FontAwesomeIcon icon={faSpinner} spin size="2x" />
            </div>
          )}

          {isError && (
            <p className="text-center text-gray-400 py-10  w-full">
              Nothing found.
            </p>
          )}

          {!isLoading && !isError && (!events || events.length === 0) && (
            <p className="text-center text-gray-500 py-10">No events found.</p>
          )}

          {!isLoading && !isError && events?.length > 0 && (
            <div className="public-card-grid">
              {events.map((ev) => (
                <DisplayEventAnnounce
                  key={ev.id}
                  event={ev}
                  clicked={() => handelEventClick(ev.id)}
                />
              ))}
            </div>
          )}
        </div>
       </div>
      </main>
      <BigFooter />
    </>
  );
}
