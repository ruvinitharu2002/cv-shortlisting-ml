import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from 'recharts';

const EDU = ['No Formal', 'O/L', 'A/L', 'Diploma', 'Degree+'];

const ScoreRing = ({ score }) => {
  const r = 54, circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 65 ? '#2E7D52' : score >= 45 ? '#C9A84C' : '#9B2335';
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      <circle cx={70} cy={70} r={r} fill="none" stroke="#E5DDD0" strokeWidth={10} />
      <circle cx={70} cy={70} r={r} fill="none" stroke={color} strokeWidth={10}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform="rotate(-90 70 70)" style={{ transition: 'all 1s ease' }} />
      <text x={70} y={65} textAnchor="middle" fontSize={26} fontWeight={700} fill={color} fontFamily="Playfair Display, serif">{score}%</text>
      <text x={70} y={82} textAnchor="middle" fontSize={11} fill="#6B7280" fontFamily="DM Sans, sans-serif">Score</text>
    </svg>
  );
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#0D1B2A', border: '1px solid #C9A84C', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#FAF7F2', maxWidth: 220 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{d.label}</div>
      <div style={{ color: d.shap_value > 0 ? '#6BCF9F' : '#F08080' }}>
        SHAP: {d.shap_value > 0 ? '+' : ''}{d.shap_value.toFixed(4)}
      </div>
      <div style={{ color: 'rgba(250,247,242,0.55)', marginTop: 4, fontSize: 11 }}>
        {d.shap_value > 0 ? '▲ Increases shortlisting chance' : '▼ Decreases shortlisting chance'}
      </div>
    </div>
  );
};

export default function Results() {
  const { state } = useLocation();
  if (!state?.result) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <p style={{ color: 'var(--text-muted)' }}>No results found.</p>
      <Link to="/upload" style={{ color: '#C9A84C', fontWeight: 600 }}>← Go back to upload</Link>
    </div>
  );

  const r = state.result;
  const shortlisted = r.shortlisted;
  const statusColor = shortlisted ? 'var(--success)' : 'var(--danger)';
  const statusBg    = shortlisted ? 'var(--success-bg)' : 'var(--danger-bg)';

  const chartData = (r.top_features || []).map(f => ({
    label: f.label.length > 24 ? f.label.slice(0, 22) + '…' : f.label,
    fullLabel: f.label,
    shap_value: f.shap_value,
    abs_impact: f.abs_impact,
    impact: f.impact,
  })).sort((a, b) => a.shap_value - b.shap_value);

  const card = (style = {}) => ({
    background: '#fff', borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)', padding: 28,
    boxShadow: 'var(--shadow-sm)', ...style,
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ivory)', padding: '40px 24px' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>

        {/* Back */}
        <Link to="/upload" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28 }}>
          ← Back to Upload
        </Link>

        {/* Decision Banner */}
        <div style={{ ...card(), background: shortlisted ? 'linear-gradient(135deg, #1A3A28, #0D2A1E)' : 'linear-gradient(135deg, #3A0D1A, #2A0D14)', border: `1px solid ${statusColor}`, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ScoreRing score={r.score} />
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: `${statusColor}22`, border: `1px solid ${statusColor}44`, borderRadius: 100, padding: '4px 14px', marginBottom: 10 }}>
                <span style={{ color: statusColor, fontWeight: 700, fontSize: 13 }}>
                  {shortlisted ? '✓ SHORTLISTED' : '✗ NOT SHORTLISTED'}
                </span>
              </div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: '#FAF7F2', marginBottom: 6 }}>{r.filename}</h1>
              <p style={{ color: 'rgba(250,247,242,0.6)', fontSize: 14 }}>
                Role: <strong style={{ color: '#C9A84C' }}>{r.job_role}</strong> ·
                Threshold: <strong style={{ color: '#FAF7F2' }}>{r.threshold}%</strong>
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

          {/* CV Summary */}
          <div style={card()}>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>CV Summary</h2>
            {[
              { label: 'Education',        value: EDU[r.cv_summary?.education_level ?? 0] },
              { label: 'Experience',       value: `${r.cv_summary?.experience_years ?? 0} year${r.cv_summary?.experience_years !== 1 ? 's' : ''}` },
              { label: 'Skills Detected',  value: `${r.cv_summary?.skills_detected ?? 0} / 20` },
              { label: 'Certifications',   value: `${r.cv_summary?.certs_detected ?? 0} / 7` },
              { label: 'References',       value: r.cv_summary?.has_references ? '✓ Yes' : '✗ No' },
              { label: 'Cover Letter',     value: r.cv_summary?.cover_letter    ? '✓ Yes' : '✗ No' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{label}</span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Recommendations */}
          <div style={card()}>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>
              {shortlisted ? '🎯 Strengths' : '💡 Recommendations'}
            </h2>
            {shortlisted ? (
              <div>
                <div style={{ background: 'var(--success-bg)', border: '1px solid #A8D5BE', borderRadius: 10, padding: 16, marginBottom: 16 }}>
                  <p style={{ color: 'var(--success)', fontWeight: 600, marginBottom: 4 }}>Strong candidate!</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>This CV meets or exceeds the criteria for <strong>{r.job_role}</strong>.</p>
                </div>
                {(r.top_features || []).filter(f => f.impact === 'positive').slice(0, 4).map(f => (
                  <div key={f.feature} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--success)', fontWeight: 700, marginTop: 2 }}>+</span>
                    <span style={{ fontSize: 14, color: 'var(--text-primary)' }}>{f.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                {(r.recommendations || []).length > 0 ? r.recommendations.map((rec, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 14, padding: '12px 14px', background: 'var(--ivory)', borderRadius: 10, border: '1px solid var(--border)' }}>
                    <span style={{ color: '#C9A84C', fontWeight: 700, fontSize: 18, lineHeight: 1 }}>→</span>
                    <span style={{ fontSize: 14, lineHeight: 1.6 }}>{rec}</span>
                  </div>
                )) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No specific recommendations available.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* SHAP Chart */}
        <div style={card({ marginBottom: 20 })}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, marginBottom: 6 }}>SHAP Explainability — Why This Decision?</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Each bar shows how much a feature <span style={{ color: '#2E7D52', fontWeight: 600 }}>increased (green)</span> or <span style={{ color: '#9B2335', fontWeight: 600 }}>decreased (red)</span> the shortlisting probability.
            </p>
          </div>
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 40, top: 4, bottom: 4 }}>
              <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={v => v.toFixed(3)} />
              <YAxis type="category" dataKey="label" width={190} tick={{ fontSize: 12, fill: '#374151' }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine x={0} stroke="#E5DDD0" strokeWidth={2} />
              <Bar dataKey="shap_value" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.shap_value > 0 ? '#2E7D52' : '#9B2335'} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Model info footer */}
        <div style={{ background: 'var(--navy)', borderRadius: 'var(--radius-lg)', padding: 20, display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          {[
            { l: 'Model', v: 'Random Forest' },
            { l: 'Explainability', v: 'SHAP' },
            { l: 'Accuracy', v: `${(r.model_metrics?.accuracy * 100 || 0).toFixed(1)}%` },
            { l: 'ROC-AUC', v: r.model_metrics?.roc_auc || 'N/A' },
          ].map(({ l, v }) => (
            <div key={l}>
              <div style={{ color: 'rgba(250,247,242,0.5)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>{l}</div>
              <div style={{ color: '#C9A84C', fontWeight: 700, fontSize: 16 }}>{v}</div>
            </div>
          ))}
          <div style={{ marginLeft: 'auto' }}>
            <Link to="/upload" style={{ padding: '10px 20px', background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)', color: '#C9A84C', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
              Analyse Another CV
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
