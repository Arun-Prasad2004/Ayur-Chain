import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { manufacturerAPI } from '../services/api';

const ManufacturerDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [finalizeForm, setFinalizeForm] = useState({
    sealId: '',
    lotNumber: '',
    expiryDate: '',
    manufacturingNotes: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'manufacturer') {
      navigate('/login?role=manufacturer');
    }
  }, [user, navigate]);

  const handleScanQR = () => {
    const demoSealId = `SEAL-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    setFinalizeForm({ ...finalizeForm, sealId: demoSealId });
    setMessage({ type: 'success', text: `QR Code Scanned: ${demoSealId}` });
  };

  const generateLotNumber = () => {
    const date = new Date();
    const lotNum = `LOT-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
    setFinalizeForm({ ...finalizeForm, lotNumber: lotNum });
    setMessage({ type: 'success', text: `Lot number generated: ${lotNum}` });
  };

  const handleFinalize = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      await manufacturerAPI.finalizeManufacturing(finalizeForm);
      setMessage({ type: 'success', text: `Product ${finalizeForm.sealId} finalized and ready for distribution!` });
      setFinalizeForm({
        sealId: '',
        lotNumber: '',
        expiryDate: '',
        manufacturingNotes: ''
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to finalize manufacturing' });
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
          <div className="logo">📦 AyurChain - Manufacturer</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: '#757575' }}>Welcome, <strong>{user?.name}</strong></span>
            <button onClick={handleLogout} className="btn btn-outline">Logout</button>
          </div>
        </div>
      </div>

      <div className="dashboard">
        <div className="container">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Manufacturer Dashboard</h1>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type}`} style={{ marginBottom: '2rem' }}>
              {message.type === 'success' ? '✅' : '⚠️'} {message.text}
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #1976D2 0%, #1565C0 100%)' }}>
              <div className="stat-value">156</div>
              <div className="stat-label">Products Manufactured</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">142</div>
              <div className="stat-label">Batches Sealed</div>
            </div>
            <div className="stat-card secondary">
              <div className="stat-value">14</div>
              <div className="stat-label">In Production</div>
            </div>
            <div className="stat-card accent">
              <div className="stat-value">128</div>
              <div className="stat-label">Distributed</div>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card">
              <h2 style={{ color: '#1976D2', marginBottom: '1.5rem' }}>📦 Finalize Manufacturing</h2>
              <p style={{ color: '#757575', marginBottom: '1.5rem' }}>
                Complete final product packaging and generate distribution QR code
              </p>
              
              <form onSubmit={handleFinalize}>
                <div className="form-group">
                  <label className="form-label">Seal ID (Scan QR Code)</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Scan QR or enter manually"
                      value={finalizeForm.sealId}
                      onChange={(e) => setFinalizeForm({ ...finalizeForm, sealId: e.target.value })}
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
                  <label className="form-label">Manufacturing Lot Number</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., LOT-20240115-0001"
                      value={finalizeForm.lotNumber}
                      onChange={(e) => setFinalizeForm({ ...finalizeForm, lotNumber: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      onClick={generateLotNumber}
                      className="btn btn-outline"
                      style={{ minWidth: '120px' }}
                    >
                      Generate
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={finalizeForm.expiryDate}
                    onChange={(e) => setFinalizeForm({ ...finalizeForm, expiryDate: e.target.value })}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Manufacturing Notes</label>
                  <textarea
                    className="form-control"
                    placeholder="Enter packaging details, batch information, storage instructions..."
                    value={finalizeForm.manufacturingNotes}
                    onChange={(e) => setFinalizeForm({ ...finalizeForm, manufacturingNotes: e.target.value })}
                    rows="4"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%', background: '#1976D2', fontSize: '1.1rem' }}
                >
                  {loading ? 'Finalizing...' : '✅ Finalize & Seal Product'}
                </button>
              </form>
            </div>

            <div>
              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ color: '#1976D2', marginBottom: '1rem' }}>📋 Recent Products</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { id: 'SEAL-2024-045', herb: 'Ashwagandha Capsules', lot: 'LOT-20240115-0042', status: 'Sealed' },
                    { id: 'SEAL-2024-044', herb: 'Tulsi Extract', lot: 'LOT-20240115-0041', status: 'In Production' },
                    { id: 'SEAL-2024-043', herb: 'Brahmi Powder', lot: 'LOT-20240115-0040', status: 'Sealed' }
                  ].map((product, idx) => (
                    <div key={idx} style={{
                      padding: '16px',
                      background: '#F5F5F5',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${product.status === 'Sealed' ? '#4CAF50' : '#FF9800'}`
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <strong style={{ color: '#1976D2' }}>{product.id}</strong>
                        <span className={`badge badge-${product.status === 'Sealed' ? 'success' : 'warning'}`}>
                          {product.status}
                        </span>
                      </div>
                      <div style={{ color: '#757575', fontSize: '0.9rem' }}>
                        {product.herb}
                      </div>
                      <div style={{ color: '#757575', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                        {product.lot}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ background: '#E3F2FD', borderLeft: '4px solid #1976D2' }}>
                <h4 style={{ color: '#1976D2', marginBottom: '0.75rem' }}>📝 Manufacturing Steps</h4>
                <ol style={{ margin: 0, paddingLeft: '20px', color: '#757575', lineHeight: '1.8', fontSize: '0.95rem' }}>
                  <li>Receive quality-certified batches from lab</li>
                  <li>Scan seal QR code to verify blockchain record</li>
                  <li>Process into final product form (capsules, powder, extract)</li>
                  <li>Generate unique manufacturing lot number</li>
                  <li>Package and seal for distribution</li>
                  <li>QR code enables consumer verification</li>
                </ol>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '30px' }}>
            <h3 style={{ color: '#1976D2', marginBottom: '1.5rem' }}>📊 Production Overview</h3>
            <div className="grid grid-3">
              <div>
                <h4 style={{ color: '#757575', fontSize: '0.9rem', marginBottom: '1rem' }}>Top Products</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { name: 'Ashwagandha Capsules', count: 45 },
                    { name: 'Tulsi Extract', count: 32 },
                    { name: 'Triphala Powder', count: 28 }
                  ].map((prod, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: '#F5F5F5', borderRadius: '6px' }}>
                      <span style={{ fontSize: '0.9rem' }}>{prod.name}</span>
                      <span style={{ fontWeight: '600', color: '#1976D2' }}>{prod.count}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 style={{ color: '#757575', fontSize: '0.9rem', marginBottom: '1rem' }}>Quality Ratings</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ padding: '8px', background: '#E8F5E9', borderRadius: '6px', borderLeft: '3px solid #4CAF50' }}>
                    <div style={{ fontSize: '0.9rem', color: '#2E7D32' }}>Excellent (&gt;98%)</div>
                    <div style={{ fontWeight: '600', fontSize: '1.2rem', color: '#2E7D32' }}>85%</div>
                  </div>
                  <div style={{ padding: '8px', background: '#FFF3E0', borderRadius: '6px', borderLeft: '3px solid #FF9800' }}>
                    <div style={{ fontSize: '0.9rem', color: '#E65100' }}>Good (95-98%)</div>
                    <div style={{ fontWeight: '600', fontSize: '1.2rem', color: '#E65100' }}>12%</div>
                  </div>
                  <div style={{ padding: '8px', background: '#FFEBEE', borderRadius: '6px', borderLeft: '3px solid #F44336' }}>
                    <div style={{ fontSize: '0.9rem', color: '#C62828' }}>Below Standard</div>
                    <div style={{ fontWeight: '600', fontSize: '1.2rem', color: '#C62828' }}>3%</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ color: '#757575', fontSize: '0.9rem', marginBottom: '1rem' }}>This Month</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ padding: '12px', background: '#F5F5F5', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#1976D2' }}>42</div>
                    <div style={{ fontSize: '0.85rem', color: '#757575' }}>Products Manufactured</div>
                  </div>
                  <div style={{ padding: '12px', background: '#F5F5F5', borderRadius: '6px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#4CAF50' }}>38</div>
                    <div style={{ fontSize: '0.85rem', color: '#757575' }}>Quality Passed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManufacturerDashboard;
