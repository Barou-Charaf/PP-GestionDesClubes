import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

import Header from '../landing/Components/Header';
import BigFooter from '../BigFooter';
import DisplayEventAnnounce from '../events/components/DisplayEventAnnounce';
import { Contex } from '../../App';

export default function AllAnnouncements() {
  const navigate = useNavigate();
  const { login } = useContext(Contex);
  const [searchTerm, setSearchTerm] = useState('');

  const { data = [], isLoading, isError, error } = useQuery({
    queryKey: ['all-announcements', searchTerm],
    queryFn: () =>
      axios
        .get('http://localhost:8000/api/announcements', {
          params: { search: searchTerm },
          headers: {
            'Content-Type': 'application/json',
          },
        })
        .then((res) => {
          const raw = res.data?.data || [];
          return raw.map((item) => ({
            ...item,
            images: item.image ? [item.image] : [],
            departement: 'Depart informatique', // Static or dynamic if needed
          }));
        }),
    keepPreviousData: true, // Optional: prevents UI flickering
  });

  const handleEventClick = (EventId) => {
    navigate(`/Announcements/${EventId}`);
  };

  return (
    <>
      <section className="public-header-wrap">
        <Header login={login} />
      </section>

      <main className="public-list-main">
        <div className="public-container">
        <div className="public-search">
          <input
            onChange={(e) => setSearchTerm(e.target.value)}
            type="text"
            placeholder="Search Announcement By Name"
            aria-label="Search announcements"
          />
        </div>

        <div className="public-card-grid">
          {isLoading ? (
                     <div className="public-status">
                       <FontAwesomeIcon icon={faSpinner} spin size="2x" />
                     </div>
                   ) : isError ? (
            <p className="text-center text-red-500 py-10">Error: {error.message}</p>
          ) : data.length !== 0 ? (
            data.map((ele, index) => (
              <DisplayEventAnnounce
                key={index}
                event={ele}
                clicked={() => handleEventClick(ele.id)}
              />
            ))
          ) : (
            <p className="public-status">Nothing found.</p>
          )}
        </div>

        </div>
      </main>
      <BigFooter />
    </>
  );
}
