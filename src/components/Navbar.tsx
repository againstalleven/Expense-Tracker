import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from './Button';

const navLinks = [
  { to: '/', label: 'Expenses' },
  { to: '/add', label: '+ Add' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/recurring', label: '🔁 Recurring' },
  { to: '/categories', label: '🏷️ Categories' },
];

export function Navbar() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useThemeContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/login');
    } catch {
      setSigningOut(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <nav style={navStyle}>
        <div style={innerStyle}>
          {/* Logo */}
          <Link to="/" style={logoStyle} onClick={() => setMenuOpen(false)}>
            <span style={{ fontSize: 22 }}>💸</span>
            <span>ExpenseTracker</span>
          </Link>

          {/* Desktop nav links */}
          <div className="nav-desktop-links">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  ...navLinkStyle,
                  background: location.pathname === link.to ? 'var(--color-primary-light)' : 'transparent',
                  color: location.pathname === link.to ? 'var(--color-primary-dark)' : 'var(--color-text-muted)',
                  fontWeight: location.pathname === link.to ? 600 : 400,
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span className="nav-desktop-email">{user?.email}</span>

            <button
              onClick={toggle}
              style={themeToggleStyle}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <Button
              className="nav-desktop-signout"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              loading={signingOut}
            >
              Sign out
            </Button>

            {/* Hamburger — mobile only */}
            <button
              className="nav-hamburger"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
              style={hamburgerStyle}
            >
              <span style={barStyle(menuOpen, 0)} />
              <span style={barStyle(menuOpen, 1)} />
              <span style={barStyle(menuOpen, 2)} />
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div style={mobileMenuStyle}>
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                style={{
                  ...mobileNavLinkStyle,
                  background: location.pathname === link.to ? 'var(--color-primary-light)' : 'transparent',
                  color: location.pathname === link.to ? 'var(--color-primary-dark)' : 'var(--color-text)',
                }}
              >
                {link.label}
              </Link>
            ))}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{user?.email}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={toggle} style={themeToggleStyle}>
                  {theme === 'dark' ? '☀️' : '🌙'}
                </button>
                <Button variant="ghost" size="sm" onClick={handleSignOut} loading={signingOut} fullWidth>
                  Sign out
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

/* Responsive CSS injected once with the component */
const css = `
  .nav-desktop-links { display: none; align-items: center; gap: 4px; }
  .nav-desktop-email { display: none; font-size: 12px; color: var(--color-text-muted); }
  .nav-desktop-signout { display: none !important; }
  .nav-hamburger { display: flex !important; }

  @media (min-width: 768px) {
    .nav-desktop-links { display: flex; }
    .nav-desktop-email { display: inline; }
    .nav-desktop-signout { display: inline-flex !important; }
    .nav-hamburger { display: none !important; }
  }
`;

const navStyle: React.CSSProperties = {
  background: 'var(--color-surface)',
  borderBottom: '1px solid var(--color-border)',
  boxShadow: 'var(--shadow-sm)',
  position: 'sticky',
  top: 0,
  zIndex: 100,
};

const innerStyle: React.CSSProperties = {
  maxWidth: 1100,
  margin: '0 auto',
  padding: '0 16px',
  height: 56,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
};

const logoStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 16,
  fontWeight: 700,
  color: 'var(--color-text)',
  textDecoration: 'none',
  letterSpacing: '-0.3px',
  flexShrink: 0,
};

const navLinkStyle: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: 'var(--radius-md)',
  fontSize: 13,
  textDecoration: 'none',
  transition: 'all 0.15s',
  whiteSpace: 'nowrap',
};

const hamburgerStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: 6,
  flexDirection: 'column',
  gap: 5,
  alignItems: 'center',
  flexShrink: 0,
};

function barStyle(open: boolean, i: number): React.CSSProperties {
  return {
    display: 'block',
    width: 22,
    height: 2,
    background: 'var(--color-text)',
    borderRadius: 2,
    transition: 'all 0.2s',
    opacity: open && i === 1 ? 0 : 1,
    transform:
      open && i === 0 ? 'translateY(7px) rotate(45deg)' :
      open && i === 2 ? 'translateY(-7px) rotate(-45deg)' : 'none',
  };
}

const mobileMenuStyle: React.CSSProperties = {
  borderTop: '1px solid var(--color-border)',
  background: 'var(--color-surface)',
  display: 'flex',
  flexDirection: 'column',
};

const mobileNavLinkStyle: React.CSSProperties = {
  padding: '14px 20px',
  fontSize: 15,
  textDecoration: 'none',
  borderBottom: '1px solid var(--color-border)',
  fontWeight: 500,
};

const themeToggleStyle: React.CSSProperties = {
  background: 'var(--color-surface-2)',
  border: '1.5px solid var(--color-border)',
  borderRadius: 8,
  width: 36,
  height: 36,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 16,
  cursor: 'pointer',
  flexShrink: 0,
};
