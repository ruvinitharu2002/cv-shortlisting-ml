import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import toast from 'react-hot-toast';

const JOB_ROLES = [
  { icon: '🏨', role: 'Front Desk Receptionist', color: '#1A3A5C' },
  { icon: '🍽️', role: 'Food & Beverage Server',  color: '#3A1A1A' },
  { icon: '🧹', role: 'Housekeeping Attendant',   color: '#1A3A28' },
  { icon: '👨‍🍳', role: 'Kitchen Assistant',        color: '#3A2A1A' },
];

export default function Upload() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState('');
  const [file, setFile]                 = useState(null);
  const [mode, setMode]                 = useState('single'); // single | batch
  const [batchFiles, setBatchFiles]     = useState([]);
  const [loading, setLoading]           = useState(false);

  const onDrop = useCallback((accepted) => {
    if (mode === 'single') {
      setFile(accepted[0]);
    } else {
      setBatchFiles(prev => [...prev, ...accepted].slice(0, 20));
    }
  }, [mode]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    multiple: mode === 'batch',
  });

  const removeFile = (i) => setBatchFiles(prev => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async () => {
    if (!selectedRole) { toast.error('Please select a job role first.'); return; }

    if (mode === 'single' && !file) { toast.error('Please upload a CV file.'); return; }
    if (mode === 'batch' && batchFiles.length === 0) { toast.error('Please upload at least one CV.'); return; }

    setLoading(true);
    try {
      if (mode === 'single') {
        const fd = new FormData();
        fd.append('cv', file);
        fd.append('job_role', selectedRole);
        const { data } = await axios.post('/api/predict', fd);
        navigate('/results', { state: { result: data, role: selectedRole } });
      } else {
        const fd = new FormData();
        batchFiles.forEach(f => fd.append('cvs', f));
        fd.append('job_role', selectedRole);
        const { data } = await axios.post('/api/batch-predict', fd);
        navigate('/batch', { state: { result: data } });
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const card = (active) => ({
    background: active ? 'linear-gradient(135deg, var(--navy), var(--navy-mid))' : '#fff',
    border: `2px solid ${active ? '#C9A84C' : 'var(--border)'}`,
    borderRadius: 14,
    padding: '20px 24px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex', alignItems: 'center', gap: 14,
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--ivory)', padding: '48px 24px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 36, marginBottom: 8 }}>CV Shortlisting</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 16 }}>
            Upload a CV and select a job role. Our AI will assess and explain its shortlisting decision.
          </p>
        </div>

        {/* Mode Toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32, background: '#fff', border: '1px solid var(--border)', borderRadius: 12, padding: 6, width: 'fit-content' }}>
          {['single', 'batch'].map(m => (
            <button key={m} onClick={() => { setMode(m); setFile(null); setBatchFiles([]); }} style={{
              padding: '8px 20px', borderRadius: 8, border: 'none',
              background: mode === m ? 'var(--navy)' : 'transparent',
              color: mode === m ? '#FAF7F2' : 'var(--text-muted)',
              fontWeight: 600, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: "'DM Sans', sans-serif",
            }}>
              {m === 'single' ? '📄 Single CV' : '📂 Batch (Multiple)'}
            </button>
          ))}
        </div>

        {/* Step 1 — Job Role */}
        <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: 28, marginBottom: 20, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 28, height: 28, background: 'var(--navy)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C9A84C', fontWeight: 700, fontSize: 13 }}>1</div>
            <h2 style={{ fontSize: 18 }}>Select Job Role</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {JOB_ROLES.map(({ icon, role }) => (
              <div key={role} style={card(selectedRole === role)} onClick={() => setSelectedRole(role)}>
                <span style={{ fontSize: 28 }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: selectedRole === role ? '#FAF7F2' : 'var(--text-primary)' }}>{role}</div>
                  {selectedRole === role && <div style={{ fontSize: 11, color: '#C9A84C', fontWeight: 600, marginTop: 2 }}>✓ Selected</div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 2 — Upload */}
        <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: 28, marginBottom: 24, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ width: 28, height: 28, background: 'var(--navy)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C9A84C', fontWeight: 700, fontSize: 13 }}>2</div>
            <h2 style={{ fontSize: 18 }}>Upload CV{mode === 'batch' ? 's' : ''}</h2>
          </div>

          <div {...getRootProps()} style={{
            border: `2px dashed ${isDragActive ? '#C9A84C' : 'var(--border)'}`,
            borderRadius: 12, padding: '48px 24px', textAlign: 'center',
            background: isDragActive ? 'rgba(201,168,76,0.05)' : 'var(--ivory)',
            cursor: 'pointer', transition: 'all 0.2s',
          }}>
            <input {...getInputProps()} />
            <div style={{ fontSize: 40, marginBottom: 12 }}>
              {isDragActive ? '📂' : '📄'}
            </div>
            <p style={{ fontWeight: 600, marginBottom: 6, color: isDragActive ? '#C9A84C' : 'var(--text-primary)' }}>
              {isDragActive ? 'Drop CV here...' : 'Drag & drop CV here'}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>or click to browse · PDF, DOCX accepted</p>
          </div>

          {/* Single file preview */}
          {mode === 'single' && file && (
            <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--success-bg)', border: '1px solid #A8D5BE', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 20 }}>📄</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--success)' }}>{file.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB</div>
                </div>
              </div>
              <button onClick={() => setFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18 }}>✕</button>
            </div>
          )}

          {/* Batch file list */}
          {mode === 'batch' && batchFiles.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: 'var(--text-muted)' }}>{batchFiles.length} CV{batchFiles.length > 1 ? 's' : ''} selected</p>
              {batchFiles.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--ivory)', borderRadius: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 13 }}>📄 {f.name}</span>
                  <button onClick={() => removeFile(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', padding: '16px',
          background: loading ? '#9A7835' : 'linear-gradient(135deg, #C9A84C, #9A7835)',
          color: '#0D1B2A', border: 'none', borderRadius: 12,
          fontWeight: 700, fontSize: 16, cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: "'DM Sans', sans-serif",
          transition: 'opacity 0.2s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        }}>
          {loading ? (
            <>
              <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite', width: 18, height: 18, border: '2px solid #0D1B2A', borderTopColor: 'transparent', borderRadius: '50%' }} />
              Analysing CV...
            </>
          ) : (
            `Analyse & Shortlist ${mode === 'batch' ? `(${batchFiles.length} CVs)` : ''} →`
          )}
        </button>

        <p style={{ textAlign: 'center', marginTop: 14, color: 'var(--text-muted)', fontSize: 12 }}>
          CVs are processed locally and not stored. Results are generated by a trained Random Forest model.
        </p>
      </div>
    </div>
  );
}
