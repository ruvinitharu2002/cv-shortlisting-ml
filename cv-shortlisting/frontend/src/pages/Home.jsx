import React from 'react';
import { Link } from 'react-router-dom';

const JOB_CARDS = [
  { icon: '🏨', role: 'Front Desk Receptionist', desc: 'Guest check-in, reservations & front office operations', tags: ['Communication','Customer Service','Computer Skills'] },
  { icon: '🍽️', role: 'Food & Beverage Server',   desc: 'Restaurant, hotel & banquet service excellence', tags: ['Teamwork','Food Safety','Stamina'] },
  { icon: '🧹', role: 'Housekeeping Attendant',   desc: 'Maintaining impeccable room & public area standards', tags: ['Attention to Detail','Time Management','Cleanliness'] },
  { icon: '👨‍🍳', role: 'Kitchen Assistant',        desc: 'Food preparation, hygiene & kitchen support', tags: ['Food Prep','Hygiene','Knife Skills'] },
];

const STEPS = [
  { n: '01', title: 'Select Job Role',   desc: 'Choose one of 4 hospitality entry-level positions.' },
  { n: '02', title: 'Upload CV',         desc: 'Upload PDF or DOCX — our parser extracts all key features.' },
  { n: '03', title: 'AI Analysis',       desc: 'Random Forest model scores the CV against role criteria.' },
  { n: '04', title: 'Explainable Result',desc: 'See the decision + SHAP-powered reason why, instantly.' },
];

export default function Home() {
  return (
    <div style={{ background: 'var(--ivory)', minHeight: '100vh' }}>

      {/* Hero */}
      <section style={{
        background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-mid) 60%, #1A3A5C 100%)',
        padding: '96px 24px 80px',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        {[...Array(3)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 300 + i * 200, height: 300 + i * 200,
            borderRadius: '50%',
            border: `1px solid rgba(201,168,76,${0.08 - i * 0.02})`,
            top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            pointerEvents: 'none',
          }} />
        ))}

        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.3)',
            borderRadius: 100, padding: '6px 16px', marginBottom: 28,
          }}>
            <span style={{ fontSize: 12 }}>✦</span>
            <span style={{ color: '#C9A84C', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600 }}>
              Explainable AI · Research Project
            </span>
          </div>

          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
            color: '#FAF7F2', fontWeight: 700, lineHeight: 1.15,
            marginBottom: 20,
          }}>
            Smarter CV Shortlisting<br/>
            <span style={{ color: '#C9A84C' }}>for Hospitality</span>
          </h1>

          <p style={{ color: 'rgba(250,247,242,0.7)', fontSize: 18, maxWidth: 540, margin: '0 auto 40px', lineHeight: 1.7 }}>
            An explainable machine learning system that shortlists entry-level hospitality candidates
            with full transparency on <em style={{ color: '#C9A84C' }}>why</em> each decision was made.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/upload" style={{
              padding: '14px 32px',
              background: 'linear-gradient(135deg, #C9A84C, #9A7835)',
              color: '#0D1B2A', borderRadius: 10, fontWeight: 700, fontSize: 16,
              textDecoration: 'none', transition: 'opacity 0.2s',
            }}>
              Shortlist a CV →
            </Link>
            <Link to="/model-info" style={{
              padding: '14px 32px',
              border: '1px solid rgba(201,168,76,0.4)',
              color: '#FAF7F2', borderRadius: 10, fontWeight: 500, fontSize: 16,
              textDecoration: 'none',
            }}>
              View Model Info
            </Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div style={{
        background: '#FAF7F2', borderBottom: '1px solid var(--border)',
        padding: '24px', display: 'flex', justifyContent: 'center', gap: 64, flexWrap: 'wrap',
      }}>
        {[
          { v: '4', l: 'Job Roles' },
          { v: '1,200+', l: 'Training Samples' },
          { v: 'SHAP', l: 'Explainability' },
          { v: '~90%', l: 'Model Accuracy' },
        ].map(({ v, l }) => (
          <div key={l} style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: '#C9A84C' }}>{v}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Job Roles */}
      <section style={{ padding: '72px 24px', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 32, marginBottom: 12 }}>Supported Job Roles</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>Four entry-level hospitality positions with role-specific criteria</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {JOB_CARDS.map(({ icon, role, desc, tags }) => (
            <div key={role} style={{
              background: '#fff', borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)', padding: 28,
              transition: 'all 0.25s', cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#C9A84C'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(201,168,76,0.15)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ fontSize: 36, marginBottom: 14 }}>{icon}</div>
              <h3 style={{ fontSize: 17, fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>{role}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>{desc}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {tags.map(t => (
                  <span key={t} style={{
                    padding: '3px 10px', background: 'rgba(201,168,76,0.1)',
                    border: '1px solid rgba(201,168,76,0.25)', borderRadius: 100,
                    fontSize: 11, color: '#9A7835', fontWeight: 600,
                  }}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: 'var(--navy)', padding: '72px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <h2 style={{ fontSize: 32, color: '#FAF7F2', marginBottom: 12 }}>How It Works</h2>
            <p style={{ color: 'rgba(250,247,242,0.6)', fontSize: 16 }}>Four simple steps from CV upload to explainable shortlisting decision</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24 }}>
            {STEPS.map(({ n, title, desc }) => (
              <div key={n} style={{ textAlign: 'center' }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontFamily: "'Playfair Display', serif", color: '#C9A84C', fontWeight: 700, fontSize: 16,
                }}>{n}</div>
                <h3 style={{ color: '#FAF7F2', fontSize: 16, marginBottom: 8 }}>{title}</h3>
                <p style={{ color: 'rgba(250,247,242,0.55)', fontSize: 13, lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 52 }}>
            <Link to="/upload" style={{
              padding: '14px 36px',
              background: 'linear-gradient(135deg, #C9A84C, #9A7835)',
              color: '#0D1B2A', borderRadius: 10, fontWeight: 700, fontSize: 16,
              textDecoration: 'none',
            }}>
              Try It Now →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0A1520', padding: '28px 24px', textAlign: 'center' }}>
        <p style={{ color: 'rgba(250,247,242,0.35)', fontSize: 13 }}>
          HireIQ Hospitality · Final Year Research Project · Built with Random Forest + SHAP Explainability
        </p>
      </footer>
    </div>
  );
}
