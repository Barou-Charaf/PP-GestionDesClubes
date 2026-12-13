import { Link, useLocation } from 'react-router-dom';
import ensetLogo from '../../../assets/ensetLogo.png';
import { useState, useRef, useEffect, useContext } from 'react';
import Cookies from 'js-cookie';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Contex } from '../../../App';

export default function Header({ login }) {
  const { login: contextLogin } = useContext(Contex);
  const [menuOpen, setMenuOpen] = useState(false);
  const [clubsOpen, setClubsOpen] = useState(false);
  const headerRef = useRef(null);
  const location = useLocation();
  const closeMenus = () => { setMenuOpen(false); setClubsOpen(false); };

  useEffect(() => {
    closeMenus();
  }, [location.pathname]);

  useEffect(() => {
    const onPointerDown = event => {
      if (!headerRef.current?.contains(event.target)) closeMenus();
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        if (clubsOpen) {
          setClubsOpen(false);
          headerRef.current?.querySelector('[aria-controls="public-clubs"]')?.focus();
        } else if (menuOpen) {
          setMenuOpen(false);
          headerRef.current?.querySelector('[aria-controls="public-navigation"]')?.focus();
        }
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [clubsOpen, menuOpen]);

  const handleLogout = () => {
    Cookies.remove('auth_token');
    ['auth_token', 'role', 'club_id', 'isLoggedIn'].forEach(key => localStorage.removeItem(key));
    window.location.href = '/login';
  };

  const { data: clubs = [], isLoading, isError } = useQuery({
    queryKey: ['clubs'],
    queryFn: async () => {
      const res = await axios.get('http://localhost:8000/api/clubs', {
        headers: { 'Content-Type': 'application/json' },
      });
      return res.data.data ?? [];
    },
  });

  return (
    <header className="public-header public-container" ref={headerRef}>
      <Link to="/" className="public-brand" aria-label="ENSET Clubs home"><img src={ensetLogo} width="160" height="160" alt="ENSET Mohammedia" /></Link>
      <button className="public-menu-toggle" aria-expanded={menuOpen} aria-controls="public-navigation" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? 'Close ✕' : 'Menu ☰'}</button>
      <nav id="public-navigation" aria-label="Main navigation" className={`public-navigation ${menuOpen ? 'is-open' : ''}`}>
        <ul className="public-nav-links">
          <li><Link to="/">Home</Link></li>
          <li className="public-clubs-menu">
            <button aria-expanded={clubsOpen} aria-controls="public-clubs" onClick={() => setClubsOpen(open => !open)}>Clubs <span aria-hidden="true">⌄</span></button>
            {clubsOpen && <ul id="public-clubs" className="public-clubs-list">
              {isLoading ? <li>Loading clubs…</li> : isError ? <li>Failed to load clubs.</li> : clubs.length ? clubs.map(club => <li key={club.id}><Link to={`/clubs/${club.id}`} onClick={closeMenus}>{club.name}</Link></li>) : <li>No clubs found.</li>}
            </ul>}
          </li>
          <li><Link to="/events">Events</Link></li>
          <li><Link to="/announcements">Announcement</Link></li>
        </ul>
        {(login ?? contextLogin) ? <button onClick={handleLogout} className="btn">Log Out</button> : <Link className="btn" to="/login">Log In</Link>}
      </nav>
    </header>
  );
}
