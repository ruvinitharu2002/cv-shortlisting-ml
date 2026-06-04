import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import axios from 'axios';

export default function ModelInfo() {
  const [info, setInfo]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/model-info')
      .then(r => setInfo(r.data))
      .catch(() => setInfo(null))
      .finally(() => setLoading(false));
  }, []);

  const card = (style = {}) => ({
    background: '#fff', borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)', padding: 28,
    boxShadow: 'var(--shadow-sm)', ...style,
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ivory)', padding: '40px 24px' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28 }}>
          ← Back to Home
        </Link>

        <h1 style={{ fontSize: 36, marginBottom: 8 }}>Model Information</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 40 }}>
          Technical details about the Random Forest + SHAP explainability pipeline.
        </p>

        {loading && <p style={{ color: 'var(--text-muted)' }}>Loading model data…</p>}

        {!loading && !info && (
          <div style={{ background: '#FFF3CD', border: '1px solid #FFEEBA', borderRadius: 12, padding: 20 }}>
            <strong>⚠️ Backend not connected.</strong> Start the Flask API with <code>python app.py</code> to see live model metrics.
          </div>
        )}

        {/* Static info always shown */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          {/* Algorithm */}
          <div style={card()}>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Algorithm</h2>
            {[
              { l: 'Model Type', v: 'Random Forest Classifier' },
              { l: 'Explainability', v: 'SHAP (TreeExplainer)' },
              { l: 'Estimators', v: '200 trees' },
              { l: 'Max Depth', v: '12 levels' },
              { l: 'Class Weights', v: 'Balanced (fairness)' },
              { l: 'Cross-Validation', v: '5-Fold Stratified' },
            ].map(({ l, v }) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{l}</span>
                <span style={{ fontWeight: 600, fontSize: 14 }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Metrics */}
          <div style={card()}>
            <h2 style={{ fontSize: 18, marginBottom: 20 }}>Performance Metrics</h2>
            {info ? (
              [
                { l: 'Accuracy', v: `${(info.metrics?.accuracy * 100).toFixed(1)}%`, color: 'var(--success)' },
                { l: 'F1 Score', v: info.metrics?.f1_score?.toFixed(4), color: 'var(--success)' },
                { l: 'ROC-AUC', v: info.metrics?.roc_auc?.toFixed(4), color: 'var(--success)' },
                { l: 'CV F1 Mean', v: info.metrics?.cv_f1_mean?.toFixed(4), color: '#C9A84C' },
                { l: 'CV F1 Std', v: `± ${info.metrics?.cv_f1_std?.toFixed(4)}`, color: 'var(--text-muted)' },
                { l: 'Total Features', v: info.total_features, color: 'var(--text-primary)' },
              ].map(({ l, v, color }) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{l}</span>
                  <span style={{ fontWeight: 700, fontSize: 15, color }}>{v}</span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)' }}>
                <p>Connect to backend to see live metrics</p>
                <p style={{ fontSize: 13, marginTop: 8 }}>Expected accuracy: ~88–92%</p>
              </div>
            )}
          </div>
        </div>

        {/* Feature importance chart */}
        {info?.top_features?.length > 0 && (
          <div style={card({ marginBottom: 20 })}>
            <h2 style={{ fontSize: 18, marginBottom: 6 }}>Top 10 Features by SHAP Importance</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
              Mean absolute SHAP values across the test set — shows which CV attributes matter most.
            </p>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={[...info.top_features].reverse()} layout="vertical" margin={{ left: 10, right: 40 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6B7280' }} tickFormatter={v => v.toFixed(3)} />
                <YAxis type="category" dataKey="feature" width={200} tick={{ fontSize: 12, fill: '#374151' }}
                  tickFormatter={v => v.replace('skill_', '').replace('cert_', 'Cert: ').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                />
                <Tooltip formatter={(v) => [v.toFixed(4), 'Mean |SHAP|']} />
                <Bar dataKey="mean_shap" radius={[0, 4, 4, 0]}>
                  {info.top_features.map((_, i) => (
                    <Cell key={i} fill={`hsl(${40 + i * 8}, 60%, ${45 + i * 2}%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Feature groups */}
        <div style={card({ marginBottom: 20 })}>
          <h2 style={{ fontSize: 18, marginBottom: 20 }}>Feature Categories</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {[
              { icon: '🎓', title: 'Academic', desc: 'Education level (O/L → Degree), GPA equivalent', count: 2 },
              { icon: '💼', title: 'Experience', desc: 'Years of relevant work experience', count: 1 },
              { icon: '🛠️', title: 'Skills', desc: '20 domain-specific hospitality skills', count: 20 },
              { icon: '📜', title: 'Certifications', desc: '7 industry certifications', count: 7 },
              { icon: '📋', title: 'Presentation', desc: 'Cover letter, references, GPA', count: 3 },
              { icon: '🏷️', title: 'Job Role', desc: 'Encoded role-specific context', count: 1 },
            ].map(({ icon, title, desc, count }) => (
              <div key={title} style={{ padding: 16, background: 'var(--ivory)', borderRadius: 10, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{title} <span style={{ color: '#C9A84C', fontSize: 13 }}>({count})</span></div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Fairness note */}
        <div style={{ background: 'linear-gradient(135deg, var(--navy), var(--navy-mid))', borderRadius: 'var(--radius-lg)', padding: 28, border: '1px solid rgba(201,168,76,0.2)' }}>
          <h2 style={{ fontSize: 18, color: '#FAF7F2', marginBottom: 12 }}>⚖️ Fairness & Transparency</h2>
          <p style={{ color: 'rgba(250,247,242,0.7)', fontSize: 14, lineHeight: 1.8 }}>
            This model uses <strong style={{ color: '#C9A84C' }}>balanced class weights</strong> to prevent bias toward the majority class.
            SHAP explanations provide full transparency for every decision — no black box.
            No demographic features (age, gender, ethnicity) are used as predictors.
            The system is designed to complement, not replace, human recruitment judgment.
          </p>
        </div>
      </div>
    </div>
  );
}
