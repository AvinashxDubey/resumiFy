import { LogOut, Moon, Sun } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import Disclosure from './Disclosure';
import { selectTheme, selectUser, setTheme, signOut } from '../state/store';

export default function ProfileDropdown({ compact = false, className = '', onSignOut }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const theme = useSelector(selectTheme);
  if (!user) return null;

  const name = user.name || user.email;
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const dark = theme === 'dark';

  return (
    <Disclosure
      className={['profile-disclosure', compact && 'compact-profile', className].filter(Boolean).join(' ')}
      label="Account settings"
      trigger={
        <span className="profile">
          <span className="avatar">{initials}</span>
          {!compact && <span className="profile-name"><strong>{name}</strong><small>Personal workspace</small></span>}
        </span>
      }
    >
      {(close) => (
        <>
          {compact && <p className="account-name">{name}</p>}
          <button type="button" onClick={() => { dispatch(setTheme(dark ? 'light' : 'dark')); close(true); }}>
            {dark ? <Sun /> : <Moon />}{dark ? 'Light mode' : 'Dark mode'}
          </button>
          <button type="button" onClick={() => {
            close(true);
            if (onSignOut) onSignOut();
            else dispatch(signOut());
          }}><LogOut /> Sign out</button>
        </>
      )}
    </Disclosure>
  );
}
