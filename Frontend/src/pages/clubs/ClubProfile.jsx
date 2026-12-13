// src/pages/clubs/ClubProfile.jsx
import { useState, useEffect, useContext } from 'react';
import { CalendarPlus, Megaphone } from 'lucide-react';
import './club-workspace.css';
import Header from '../landing/Components/Header';
import K from '../../assets/ensetLogo.png';
import BigFooter from '../BigFooter';
import DisplayEventAnnounce from '../events/components/DisplayEventAnnounce';
import ModifieProfile from './modifieProfile';
import AddEvent from './AddEvent';
import AddAnouce from './AddAnounce';
import RoomResrvation from './RoomResrvation';
import MaterialReservation from './MaterialReservation';

import Cookies from 'js-cookie';
import { Contex } from '../../App';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faPhone,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import {
  faInstagram,
  faLinkedin,
  faFacebook
} from '@fortawesome/free-brands-svg-icons';

export default function ClubProfile() {
  const navigate = useNavigate();
  const { login, setLogin, role } = useContext(Contex);

  /* ─── get my clubId (if any) from localStorage ─── */
  const myClubId = localStorage.getItem('club_id');              // string or null

  /* ─── keep login state after refresh ─── */
  useEffect(() => {
    if (localStorage.getItem('isLoggedIn') === 'true' && typeof setLogin === 'function') {
      setLogin(true);
    }
  }, [setLogin]);

  const [activeTab, setActiveTab] = useState('announcements');
  const { id: clubId } = useParams();                             // note: string
  const token = Cookies.get('auth_token');

  /* setLogin when token exists (first load after login redirect) */
  useEffect(() => {
    if (token && typeof setLogin === 'function') setLogin(true);
  }, [token, setLogin]);

  /* local UI state */
  const [edit,     setEdit]     = useState(false);
  const [materiel, setMateriel] = useState(false);
  const [room,     setRoom]     = useState(false);
  const [event,    setEvent]    = useState(false);
  const [anouc,    setAnouce]   = useState(false);

  /* helper: am I the admin of THIS club? */
  const isOwnClub = login && role === 'admin_club' && myClubId === clubId;

  /* ────────────── FETCH CLUB PROFILE ────────────── */
  const {
    data: club,
    isLoading: clubLoading,
    isError:   clubError,
    error:     clubErrorData
  } = useQuery({
    queryKey: ['club-profile', clubId, token],
    enabled:  !!clubId,
    queryFn: async () => {
      const headers = token
        ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
        : { 'Content-Type': 'application/json' };

      const res = await axios.get(`http://localhost:8000/api/clubs/${clubId}`, { headers });

      if (res.data?.logo && !res.data.logo.startsWith('http')) {
        res.data.logo = `http://localhost:8000${res.data.logo.startsWith('/') ? '' : '/'}${res.data.logo}`;
      }
      return res.data;
    },
  });

  /* ────────────── FETCH CLUB CONTENT (events / announcements) ────────────── */
  const {
    data:       contentData = [],
    isLoading:  contentLoading,
    isError:    contentError,
    error:      contentErrorData,
    refetch:    refetchContent
  } = useQuery({
    queryKey: ['club-content', activeTab, clubId, token],
    enabled:  !!clubId,
    queryFn: async () => {
      const url = activeTab === 'announcements'
        ? `http://localhost:8000/api/Clubannouncements/${clubId}`
        : `http://localhost:8000/api/ClubActivity/${clubId}`;

      const headers = token
        ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
        : { 'Content-Type': 'application/json' };

      const res  = await axios.get(url, { headers });
      const raw  = res.data.data || [];
      return raw.map(item => ({
        ...item,
        images: (
          item.images ||
          (item.image ? [item.image] : [])
        ).map(img =>
          img.startsWith('http') ? img : `http://localhost:8000${img.startsWith('/') ? '' : '/'}${img}`
        ).filter(Boolean)
      }));
    },
  });

  /* ────────────────── LOADING / ERROR STATES ────────────────── */
  if (clubLoading || clubError || !club) {
    return (
      <>
        <div className="public-header-wrap"><Header login={login} /></div>
        <main className="public-detail">
          <div className="public-status">
            {clubLoading ? <FontAwesomeIcon icon={faSpinner} spin size="2x" aria-label="Loading club" /> :
              clubError ? `Error loading club data: ${clubErrorData?.message || 'Unknown error'}` :
                'Club not found or inaccessible.'}
          </div>
        </main>
        <BigFooter />
      </>
    );
  }

  /* ────────────────── RENDER ────────────────── */
  return (
    <>
      <div className="public-header-wrap">
        <Header login={login} />
      </div>

      <main className="public-club-main club-workspace">
        <div className="public-container public-club-layout">
          {/* ─── left column ─── */}
          <section className="public-club-sidebar club-identity-card">
            <img
              src={club.logo || K}
              alt={club.name}
              width={180}
              className="club-avatar"
              onError={(e) => { e.target.onerror = null; e.target.src = K; }}
            />
            <div className="club-identity-copy">
              <p className="club-eyebrow">ENSET student club</p>
              <h2>{club.name}</h2>
              <p className="club-recognition">
                Officially recognized by ENSET under Student Affairs Department.
              </p>
              <h3 className="club-contact-title">Contact & social</h3>
              <p className="club-contact">
                <FontAwesomeIcon icon={faEnvelope} /> {club.email || 'N/A'}
              </p>
              <p className="club-contact">
                <FontAwesomeIcon icon={faPhone} /> {club.phone || 'N/A'}
              </p>
              {club.instagram && (
                <a
                  href={club.instagram.startsWith('http') ? club.instagram : `https://${club.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="club-contact">
                  <FontAwesomeIcon icon={faInstagram} /> Instagram
                </a>
              )}
              {club.linkedin && (
                <a
                  href={club.linkedin.startsWith('http') ? club.linkedin : `https://${club.linkedin}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="club-contact">
                  <FontAwesomeIcon icon={faLinkedin} /> LinkedIn
                </a>
              )}
              {club.facebook && (
                <a
                  href={club.facebook.startsWith('http') ? club.facebook : `https://${club.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="club-contact">
                  <FontAwesomeIcon icon={faFacebook} /> Facebook
                </a>
              )}
            </div>
          </section>

          {/* ─── right column ─── */}
          <section className="public-club-content">
           <div className="public-club-heading">
            <div className=" pb-5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-700">Hello TO [{club.name}]</h1>
              <p className="text-gray-800 text-[1.3rem] underline mt-2">Reviewed By You</p>
            </div>
            { club.active ? <span
            className="bg-green-500 text-white rounded-full px-3 py-1 text-sm font-semibold h-fit w-30 text-center cursor-not-allowed"
            >Active</span>: <span
            className="bg-red-500 text-white rounded-full px-3 py-1 text-sm font-semibold h-fit w-30 text-center cursor-not-allowed"
            >Inactive</span>
            }
            </div> 

            {/* menu visible only for own-club admins */}
            {isOwnClub && (
              <div className="public-club-actions">
                <button onClick={() => setEdit(true)}     className="btn bg-white text-gray-500 border-gray-200 border rounded-full hover:bg-black hover:text-white mb-2">Edit Profile</button>
                <button onClick={() => setRoom(true)}     className="btn bg-white text-gray-500 border-gray-200 border rounded-full hover:bg-black hover:text-white mb-2">Room Reservation</button>
                <button onClick={() => setMateriel(true)} className="btn bg-white text-gray-500 border-gray-200 border rounded-full hover:bg-black hover:text-white mb-2">Material Reservation</button>
                <button onClick={() => setEvent(true)}    className="btn bg-white text-gray-500 border-gray-200 border rounded-full hover:bg-black hover:text-white mb-2">Add Event</button>
                <button onClick={() => setAnouce(true)}   className="btn bg-white text-gray-500 border-gray-200 border rounded-full hover:bg-black hover:text-white mb-2">Add Announcement</button>
              </div>
            )}

            <p className="public-club-description">
              {club.description || 'No club description provided.'}
            </p>
          </section>
        </div>

        {/* ─── tabs & content list ─── */}
        <section className="public-container club-feed">
          <div className="club-feed-heading"><div><p className="club-eyebrow">Community board</p><h2>Latest from the club</h2></div><div className="public-club-tabs">
            <button
              onClick={() => setActiveTab('announcements')}
              aria-pressed={activeTab === 'announcements'} className="club-tab">
              Announcements
            </button>
            <button
              onClick={() => setActiveTab('events')}
              aria-pressed={activeTab === 'events'} className="club-tab">
              Events
            </button>
          </div></div>

          <div className="public-card-grid">
            {contentLoading ? (
              <div className="flex justify-center items-center py-10">
                <FontAwesomeIcon icon={faSpinner} spin size="2x" />
              </div>
            ) : contentError ? (
              <p className="text-center text-red-500 py-10">
                Error: {contentErrorData?.message || 'Failed to load content.'}
              </p>
            ) : contentData.length > 0 ? (
              contentData.map(item => (
                <DisplayEventAnnounce
                  key={item.id}
                  event={item}
                  clicked={title => {
                    if (activeTab === 'events') {
                      navigate(`/events/${title}`);
                    } else {
                      navigate(`/announcements/${title}`);
                    }
                  }}
                />
              ))
            ) : (
              <div className="club-empty-state"><Megaphone size={28} /><h3>No {activeTab} yet</h3><p>{isOwnClub ? 'Share your first update with the ENSET community.' : 'Check back soon for the latest updates.'}</p>{isOwnClub && <button className="club-button-primary" onClick={() => activeTab === 'events' ? setEvent(true) : setAnouce(true)}>{activeTab === 'events' ? 'Add Event' : 'Add Announcement'}</button>}</div>
            )}
          </div>

          {/* <p className="text-center p-8 font-extrabold text-gray-600">
            <a onClick={() => console.log('load more')} className="hover:underline cursor-pointer">
              Paginations or Load on scroll...
            </a>
          </p> */}
        </section>

        {/* ─── modals (own-club only) ─── */}
        {isOwnClub && edit     && <ModifieProfile         edit={edit}     setEdit={setEdit}     clubId={clubId} currentClubData={club} token={token} />}
        {isOwnClub && materiel && <MaterialReservation    materielReservations={[]} materiel={materiel} setMateriel={setMateriel} clubId={clubId} />}
        {isOwnClub && room     && <RoomResrvation         reservations={[]}          room={room}     setRoom={setRoom}     token={token} clubId={clubId} />}
        {isOwnClub && event    && <AddEvent               clubId={clubId} setEvent={setEvent} />}
        {isOwnClub && anouc    && <AddAnouce              anouce={anouc}  setAnouce={setAnouce}  onSuccess={refetchContent} />}
      </main>

      <BigFooter />
    </>
  );
}
