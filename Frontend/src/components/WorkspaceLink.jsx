import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Contex } from '../App';

export default function WorkspaceLink({ className, guestLabel = 'Log In' }) {
  const { login, role } = useContext(Contex);
  const clubId = localStorage.getItem('club_id');
  const workspace = role === 'super_admin'
    ? '/admin'
    : role === 'admin_club' && clubId
      ? `/clubs/${encodeURIComponent(clubId)}`
      : '/events';

  return (
    <Link to={login ? workspace : '/login'} className={className}>
      {login ? 'Access your workspace' : guestLabel}
    </Link>
  );
}
