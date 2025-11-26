import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { testingLabAPI } from '../services/api';

const TestingLabDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [reportForm, setReportForm] = useState({
    sealId: '',
    purityPercentage: '',
    authenticityStatus: 'PASS',
    testNotes: '',
    certificationNumber: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'testinglab') {
      navigate('/login?role=testinglab');
    }
  }, [user, navigate]);

  const handleScanQR = () => {
    const demoSealId = `SEAL-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    setReportForm({ ...reportForm, sealId: demoSealId });
    setMessage({ type: 'success', text: `QR Code Scanned: ${demoSealId}` });
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const reportData = {
        ...reportForm,
        purityPercentage: parseFloat(reportForm.purityPercentage)
      };
      
      await testingLabAPI.uploadQualityReport(reportData);
      setMessage({ type: 'success', text: `Quality report uploaded successfully for ${reportForm.sealId}` });
      setReportForm({
        sealId: '',
        purityPercentage: '',
        authenticityStatus: 'PASS',
        testNotes: '',
        certificationNumber: ''
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to upload quality report' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div>
      <div className="header">
        <div className="navbar">
          <div className="logo">🔬 AyurChain - Testing Lab</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: '#757575' }}>Welcome, <strong>{user?.name}</strong></span>
            <button onClick={handleLogout} className="btn btn-outline">Logout</button>
          </div>
        </div>
      </div>

      <div className="dashboard">
        <div className="container">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Testing Lab Dashboard</h1>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type}`} style={{ marginBottom: '2rem' }}>
              {message.type === 'success' ? '✅' : '⚠️'} {message.text}
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #00796B 0%, #004D40 100%)' }}>
              <div className="stat-value">42</div>
              <div className="stat-label">Tests Completed</div>
            </div>
            <div className="stat-card info">
              <div className="stat-value">98.5%</div>
              <div className="stat-label">Average Purity</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">39</div>
              <div className="stat-label">Passed Tests</div>
            </div>
            <div className="stat-card secondary">
              <div className="stat-value">3</div>
              <div className="stat-label">Pending Tests</div>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card">
              <h2 style={{ color: '#00796B', marginBottom: '1.5rem' }}>🔬 Upload Quality Report</h2>
              <p style={{ color: '#757575', marginBottom: '1.5rem' }}>
                Submit laboratory test results and quality certification
              </p>
              
              <form onSubmit={handleSubmitReport}>
                <div className="form-group">
                  <label className="form-label">Seal ID (Scan QR Code)</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Scan QR or enter manually"
                      value={reportForm.sealId}
                      onChange={(e) => setReportForm({ ...reportForm, sealId: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      onClick={handleScanQR}
                      className="btn btn-secondary"
                    >
                      📱 Scan
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Purity Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    className="form-control"
                    placeholder="e.g., 98.5"
                    value={reportForm.purityPercentage}
                    onChange={(e) => setReportForm({ ...reportForm, purityPercentage: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Authenticity Status</label>
                  <select
                    className="form-control"
                    value={reportForm.authenticityStatus}
                    onChange={(e) => setReportForm({ ...reportForm, authenticityStatus: e.target.value })}
                    required
                  >
                    <option value="PASS">PASS - Authentic</option>
                    <option value="FAIL">FAIL - Not Authentic</option>
                    <option value="NEEDS_RETEST">NEEDS RETEST</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Certification Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., CERT-2024-001"
                    value={reportForm.certificationNumber}
                    onChange={(e) => setReportForm({ ...reportForm, certificationNumber: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Test Notes & Observations</label>
                  <textarea
                    className="form-control"
                    placeholder="Enter detailed test results, observations, and recommendations..."
                    value={reportForm.testNotes}
                    onChange={(e) => setReportForm({ ...reportForm, testNotes: e.target.value })}
                    rows="4"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%', background: '#00796B', fontSize: '1.1rem' }}
                >
                  {loading ? 'Uploading...' : '✅ Upload Quality Report'}
                </button>
              </form>
            </div>

            <div>
              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ color: '#00796B', marginBottom: '1rem' }}>📋 Recent Tests</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { id: 'SEAL-2024-045', herb: 'Ashwagandha', purity: 98.5, status: 'PASS' },
                    { id: 'SEAL-2024-044', herb: 'Tulsi', purity: 97.2, status: 'PASS' },
                    { id: 'SEAL-2024-043', herb: 'Brahmi', purity: 99.1, status: 'PASS' }
                  ].map((test, idx) => (
                    <div key={idx} style={{
                      padding: '16px',
                      background: '#F5F5F5',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${test.status === 'PASS' ? '#4CAF50' : '#F44336'}`
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <strong style={{ color: '#00796B' }}>{test.id}</strong>
                        <span className={`badge badge-${test.status === 'PASS' ? 'success' : 'error'}`}>
                          {test.status}
                        </span>
                      </div>
                      <div style={{ color: '#757575', fontSize: '0.9rem' }}>
                        {test.herb} • Purity: {test.purity}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ background: '#E0F2F1', borderLeft: '4px solid #00796B' }}>
                <h4 style={{ color: '#00796B', marginBottom: '0.75rem' }}>📝 Testing Standards</h4>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#757575', lineHeight: '1.8', fontSize: '0.95rem' }}>
                  <li>Minimum 95% purity required for PASS</li>
                  <li>DNA barcoding for authenticity verification</li>
                  <li>Heavy metal and pesticide screening</li>
                  <li>Moisture content analysis</li>
                  <li>Active compound quantification</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '30px' }}>
            <h3 style={{ color: '#00796B', marginBottom: '1rem' }}>📊 Quality Metrics</h3>
            <div className="grid grid-4">
              <div style={{ textAlign: 'center', padding: '20px', background: '#F5F5F5', borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', color: '#4CAF50', fontWeight: '700' }}>92.8%</div>
                <div style={{ color: '#757575', fontSize: '0.9rem', marginTop: '0.5rem' }}>Pass Rate</div>
              </div>
              <div style={{ textAlign: 'center', padding: '20px', background: '#F5F5F5', borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', color: '#00796B', fontWeight: '700' }}>98.2%</div>
                <div style={{ color: '#757575', fontSize: '0.9rem', marginTop: '0.5rem' }}>Avg Purity</div>
              </div>
              <div style={{ textAlign: 'center', padding: '20px', background: '#F5F5F5', borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', color: '#2196F3', fontWeight: '700' }}>2.4</div>
                <div style={{ color: '#757575', fontSize: '0.9rem', marginTop: '0.5rem' }}>Days Avg TAT</div>
              </div>
              <div style={{ textAlign: 'center', padding: '20px', background: '#F5F5F5', borderRadius: '8px' }}>
                <div style={{ fontSize: '2rem', color: '#FF9800', fontWeight: '700' }}>3</div>
                <div style={{ color: '#757575', fontSize: '0.9rem', marginTop: '0.5rem' }}>Pending</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestingLabDashboard;
