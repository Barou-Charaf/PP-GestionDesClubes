import ClubModal from './components/ClubModal';
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import ReserveRoom from './ReserveRoom';

const truncate = (text) =>
  (text || '').length > 30 ? text.slice(0, 30) + '...' : text;

const StatusBadge = ({ status }) => {
  const normalized = (status || '').toLowerCase();
  let bgColor = 'bg-gray-200';
  if (normalized === 'rejected') bgColor = 'bg-red-400 text-white';
  else if (normalized === 'accepted') bgColor = 'bg-green-400 text-white';
  else if (normalized === 'finished') bgColor = 'bg-gray-100 text-gray-500 border-1 border-gray-300';
  else if (normalized === 'pending') bgColor = 'bg-yellow-300';

  const label = normalized.charAt(0).toUpperCase() + normalized.slice(1);

  return (
    <div className={`text-sm font-semibold py-1 px-2 rounded-full w-[120px] text-center ${bgColor}`}>
      {label}
    </div>
  );
};

const TableWrapper = ({ children }) => (
  <div className="club-table-scroll">
    {children}
  </div>
);

const ReservationTable = ({ data, isPast, onCancel, onEdit }) => (
  <TableWrapper>
    <table className="w-full border-collapse text-base">
      <thead>
        <tr className="bg-black text-white text-sm text-left">
          <th className="p-3">#</th>
          <th className="p-3">Room’s</th>
          <th className="p-3">Reason</th>
          <th className="p-3">Date</th>
          <th className="p-3">Start</th>
          <th className="p-3">End</th>
          {isPast ? <th className="p-3">Status</th> : <th className="p-3">Actions</th>}
        </tr>
      </thead>
      <tbody>
        {!data.length && <tr><td colSpan={7} className="club-table-empty">No reservations in this view yet.</td></tr>}
        {data.map((r, i) => (
          <tr key={r.id} className="border-t border-gray-300 text-gray-700">
            <td className="p-3 text-sm">{i + 1}</td>
            <td className="p-3 text-sm">{r.salle_name}</td>
            <td className="p-3 text-sm">{truncate(r.reason)}</td>
            <td className="p-3 text-sm">{r.date}</td>
            <td className="p-3 text-sm">{r.start_time}</td>
            <td className="p-3 text-sm">{r.end_time}</td>
            <td className="p-3 text-sm">
              {isPast ? (
                <StatusBadge status={r.status} />
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(r)}
                    className="btn bg-indigo-500 active:bg-indigo-600 rounded text-white px-6 py-2 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onCancel(r.id)}
                    className="btn bg-red-500 active:bg-red-400 rounded text-white px-6 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </TableWrapper>
);

const Pagination = ({ currentPage, totalPages, setCurrentPage }) => (
  <div className="club-pagination">
    <button aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} className="p-2 rounded-full btn bg-black text-white">
      <FontAwesomeIcon icon={faChevronLeft} />
    </button>
    <span className="px-4 py-2 border border-gray-300 w-20 text-center rounded-md bg-white font-medium">
      {currentPage}
    </span>
    <button aria-label="Next page" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} className="p-2 rounded-full btn bg-black text-white">
      <FontAwesomeIcon icon={faChevronRight} />
    </button>
    <span className="ml-2 text-sm text-gray-600">of {totalPages} pages</span>
  </div>
);

export default function Myreservations({ setSeeReservations, reservations = [], token, clubId }) {
  const [currentTab, setCurrentTab] = useState('upcoming');
  const [currentPage, setCurrentPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const qc = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: (id) =>
      axios.delete(`http://localhost:8000/api/salle_reservation/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['all-reservations'] }),
    onError: (err) => alert('Delete failed: ' + (err.response?.data?.message || err.message)),
  });

  const handleCancel = (id) => {
    if (window.confirm('Cancel this reservation?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (res) => {
    setEditing(res);
  };

  const filtered = [...reservations]
    .sort((a, b) => b.id - a.id) // ✅ descending sort by ID
    .filter(r =>
      currentTab === 'past'
        ? r.status?.toLowerCase() !== 'pending'
        : r.status?.toLowerCase() === 'pending'
    );

  const perPage = 5;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <ClubModal title="My Room Reservations" description="Review pending requests and your reservation history." onClose={() => setSeeReservations(false)} wide>
      <div className="club-reservation-tabs">
        <button
          onClick={() => { setCurrentTab('upcoming'); setCurrentPage(1); }}
          className={currentTab === 'upcoming' ? 'border-b-2 border-gray-600 pb-2 font-semibold' : 'text-gray-500 pb-2'}
        >
          Upcoming
        </button>
        <button
          onClick={() => { setCurrentTab('past'); setCurrentPage(1); }}
          className={currentTab === 'past' ? 'border-b-2 border-gray-600 pb-2 font-semibold' : 'text-gray-500 pb-2'}
        >
          Past
        </button>
      </div>

      <ReservationTable
        data={current}
        isPast={currentTab === 'past'}
        onCancel={handleCancel}
        onEdit={handleEdit}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />

      {editing && (
        <ReserveRoom
          setReserve={() => setEditing(null)}
          clubId={clubId}
          initialData={editing}
        />
      )}
    </ClubModal>
  );
}
