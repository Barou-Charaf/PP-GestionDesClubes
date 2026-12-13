import ClubModal from './components/ClubModal';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faDownload } from '@fortawesome/free-solid-svg-icons';
import ReserveMaterial from './ReserveMaterial';
import MyMaterialReservations from './MyMaterialReservations';
import Cookies from 'js-cookie';

const MaterialReservation = ({ setMateriel, clubId }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [reserve, setReserve] = useState(false);
  const [seeReservations, setSeeReservations] = useState(false);
  const token = Cookies.get('auth_token');

  const { data: allReservations = [], isLoading, isError } = useQuery({
    queryKey: ['material-reservations'],
    queryFn: async () => {
      const res = await axios.get('http://localhost:8000/api/materials', {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      return (res.data.data || []).map(r => ({
        id: r.id,
        reason: r.pdf_demande,
        date: new Date(r.created_at).toLocaleDateString(),
        status: r.status,
        type: r.status === 'pending' ? 'upcoming' : 'past',
        clubId: r.club_id
      }));
    },
    enabled: !!token,
  });

  const myClubReservations = allReservations.filter(
    r => Number(r.clubId) === Number(clubId)
  );

  const perPage = 5;
  const totalPages = Math.ceil(myClubReservations.length / perPage) || 1;
  const idxLast = currentPage * perPage;
  const idxFirst = idxLast - perPage;
  const currentReservations = myClubReservations.slice(idxFirst, idxLast);

  const paginate = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  const getStatusBadge = (status) => {
    let color = 'bg-gray-300 text-gray-800';
    if (status === 'pending') color = 'bg-yellow-100 text-yellow-800 px-5 py-2';
    else if (status === 'approved') color = 'bg-green-100 text-green-800 px-5 py-2';
    else if (status === 'rejected') color = 'bg-red-100 text-red-800 px-5 py-2';

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${color}`}>
        {status || 'N/A'}
      </span>
    );
  };

  return (
    <ClubModal title="Material Reservation" description="Track equipment requests and submit a new request." onClose={() => setMateriel(false)} wide>
      <div className="club-reservation-toolbar">
        <button
          onClick={() => setSeeReservations(true)}
          className="btn bg-white text-gray-900 rounded-full border border-gray-300 hover:bg-black hover:text-white"
        >
          My Reservations
        </button>
        <button
          onClick={() => setReserve(true)}
          className="btn bg-white text-gray-900 rounded-full border border-gray-300 hover:bg-black hover:text-white"
        >
          New reservation
        </button>
      </div>

      <div className="club-reservation-list">



        {isLoading ? (
          <p>Loading...</p>
        ) : isError ? <p role="alert" className="club-notice club-notice-error">Unable to load material requests. Please try again.</p> : (
          <div className="club-table-scroll"><table className="min-w-full text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-6 py-3 text-left">ID</th>
                <th className="px-6 py-3 text-left">Reason</th>
                <th className="px-6 py-3 text-left">Reserved At</th>
                <th className="px-6 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {!currentReservations.length && <tr><td colSpan={4} className="club-table-empty">No material requests yet. Start with a new reservation.</td></tr>}
              {currentReservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td className="px-6 py-4">{reservation.id}</td>
                  <td className="px-6 py-4">
                    <a
                      href={reservation.reason}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn size-10 p-0 rounded-full "
                      title="Open PDF in new tab"
                    >
                      <FontAwesomeIcon icon={faDownload} className="w-5 h-5 text-white" />
                    </a>
                  </td>
                  <td className="px-6 py-4">{reservation.date}</td>
                  <td className="px-6 py-4">{getStatusBadge(reservation.status)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}

        <div className="club-pagination">
          <button
            aria-label="Previous page" onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="btn px-3 py-2 border border-gray-300 bg-white rounded-l-md disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <span className="px-4 py-2 border-t border-b border-gray-300">
            {currentPage} of {totalPages}
          </span>
          <button
            aria-label="Next page" onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="btn px-3 py-2 border border-gray-300 bg-white rounded-r-md disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>

      {reserve && (
        <ReserveMaterial
          setReserve={setReserve}
          clubId={clubId}
          token={token}
        />
      )}
      {seeReservations && (
        <MyMaterialReservations
          reservations={myClubReservations}
          setSeeReservations={setSeeReservations}
          token={token}
        />
      )}
    </ClubModal>
  );
};

export default MaterialReservation;
