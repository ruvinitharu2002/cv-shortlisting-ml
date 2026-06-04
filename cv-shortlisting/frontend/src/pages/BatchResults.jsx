import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';

const EDU = ['No Formal', 'O/L', 'A/L', 'Diploma', 'Degree+'];

export default function BatchResults() {
  const { state }   = useLocation();
  const [filter, setFilter] = useState('all');

  if (!state?.result) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <p style={{ color: 'var(--text-muted)' }}>No batch results found.</p>
      <Link to="/upload" style={{ color: '#C9A84C', fontWeight: 600 }}>← Upload CVs</Link>
    </div>
  );

  const r       = state.result;
  const results = r.results || [];
  const shown   = filter === 'all' ? results : filter === 'shortlisted' ? results.filter(x => x.shortlisted) : results.filter(x => !x.shortlisted);

  const pct = (n) => results.length ? Math.round((n / results.length) * 100) : 0;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ivory)', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        <Link to="/upload" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28 }}>← Back to Upload</Link>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 32, marginBottom: 6 }}>Batch Results</h1>
            <p style={{ color: 'var(--text-muted)' }}>Role: <strong style={{ color: 'var(--text-primary)' }}>{r.job_role}</strong></p>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[
              { label: 'Total', value: r.total_processed, color: '#0D1B2A', bg: '#FAF7F2', border: 'var(--border)' },
              { label: 'Shortlisted', value: r.shortlisted_count, color: 'var(--success)', bg: 'var(--success-bg)', border: '#A8D5BE' },
              { label: 'Rejected', value: r.rejected_count, color: 'var(--danger)', bg: 'var(--danger-bg)', border: '#F5B8C1' },
            ].map(({ label, value, color, bg, border }) => (
              <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: '14px 20px', textAlign: 'center', minWidth: 100 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color }}>{value}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Acceptance Rate Bar */}
        <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: 20, marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Shortlisting Rate</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{pct(r.shortlisted_count)}%</span>
          </div>
          <div style={{ background: 'var(--ivory-dark)', borderRadius: 100, height: 10, overflow: 'hidden' }}>
            <div style={{ width: `${pct(r.shortlisted_count)}%`, height: '100%', background: 'linear-gradient(90deg, var(--success), #6BCF9F)', borderRadius: 100, transition: 'width 1s ease' }} />
          </div>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {[
            { key: 'all', label: `All (${results.length})` },
            { key: 'shortlisted', label: `✓ Shortlisted (${r.shortlisted_count})` },
            { key: 'rejected', label: `✗ Rejected (${r.rejected_count})` },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)} style={{
              padding: '8px 16px', borderRadius: 8, border: 'none',
              background: filter === key ? 'var(--navy)' : '#fff',
              color: filter === key ? '#FAF7F2' : 'var(--text-muted)',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              border: `1px solid ${filter === key ? 'var(--navy)' : 'var(--border)'}`,
              fontFamily: "'DM Sans', sans-serif",
            }}>{label}</button>
          ))}
        </div>

        {/* Results Table */}
        <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', padding: '12px 20px', background: 'var(--navy)', fontSize: 12, fontWeight: 600, color: 'rgba(250,247,242,0.7)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {['Candidate (Filename)', 'Score', 'Education', 'Experience', 'Skills', 'Status'].map(h => (
              <div key={h}>{h}</div>
            ))}
          </div>

          {shown.map((cv, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', padding: '14px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--ivory)'}
              onMouseLeave={e => e.currentTarget.style.background = '#fff'}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  <span style={{ marginRight: 8, color: 'var(--text-muted)', fontSize: 12 }}>#{i + 1}</span>
                  {cv.filename}
                </div>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: cv.score >= 65 ? 'var(--success)' : cv.score >= 45 ? '#C9A84C' : 'var(--danger)' }}>
                  {cv.score}%
                </div>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{EDU[cv.cv_summary?.education_level ?? 0]}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{cv.cv_summary?.experience_years ?? 0} yr{cv.cv_summary?.experience_years !== 1 ? 's' : ''}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{cv.cv_summary?.skills_detected ?? 0}/20</div>
              <div>
                <span style={{
                  padding: '4px 10px', borderRadius: 100, fontSize: 12, fontWeight: 600,
                  background: cv.shortlisted ? 'var(--success-bg)' : 'var(--danger-bg)',
                  color: cv.shortlisted ? 'var(--success)' : 'var(--danger)',
                  border: `1px solid ${cv.shortlisted ? '#A8D5BE' : '#F5B8C1'}`,
                }}>
                  {cv.shortlisted ? '✓ Shortlisted' : '✗ Rejected'}
                </span>
              </div>
            </div>
          ))}

          {shown.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No results to show.</div>
          )}
        </div>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Link to="/upload" style={{ padding: '12px 28px', background: 'linear-gradient(135deg, #C9A84C, #9A7835)', color: '#0D1B2A', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: 15 }}>
            ← New Batch Upload
          </Link>
        </div>
      </div>
    </div>
  );
}
