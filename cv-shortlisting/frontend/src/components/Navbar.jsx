import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(13,27,42,0.97)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(201,168,76,0.3)',
    padding: '0 24px',
  },
  inner: {
    maxWidth: 1200, margin: '0 auto',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: 64,
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: 12,
    textDecoration: 'none',
  },
  logoIcon: {
    width: 36, height: 36,
    background: 'linear-gradient(135deg, #C9A84C, #9A7835)',
    borderRadius: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18,
  },
  logoText: {
    fontFamily: "'Playfair Display', serif",
    color: '#FAF7F2', fontSize: 18, fontWeight: 700,
  },
  logoSub: { color: '#C9A84C', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' },
  links: { display: 'flex', alignItems: 'center', gap: 4 },
  link: (active) => ({
    padding: '6px 14px',
    borderRadius: 8,
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: 500,
    color: active ? '#C9A84C' : 'rgba(250,247,242,0.7)',
    background: active ? 'rgba(201,168,76,0.12)' : 'transparent',
    transition: 'all 0.2s',
    border: active ? '1px solid rgba(201,168,76,0.3)' : '1px solid transparent',
  }),
  cta: {
    padding: '8px 18px',
    background: 'linear-gradient(135deg, #C9A84C, #9A7835)',
    color: '#0D1B2A', borderRadius: 8, fontWeight: 600,
    textDecoration: 'none', fontSize: 14,
    transition: 'opacity 0.2s',
  },
};

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <Link to="/" style={styles.logo}>
          <div style={styles.logoIcon}>🏨</div>
          <div>
            <div style={styles.logoText}>HireIQ</div>
            <div style={styles.logoSub}>Hospitality</div>
          </div>
        </Link>

        <div style={styles.links}>
          {[
            { to: '/',           label: 'Home' },
            { to: '/model-info', label: 'Model' },
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={styles.link(pathname === to)}>{label}</Link>
          ))}
          <Link to="/upload" style={styles.cta}>Shortlist CV →</Link>
        </div>
      </div>
    </nav>
  );
}
