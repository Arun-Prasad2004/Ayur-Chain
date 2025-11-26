import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { transferAPI } from '../services/api';

const ProcessorDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [transferForm, setTransferForm] = useState({
    sealId: '',
    pin: '',
    toUserId: '',
    notes: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'processor') {
      navigate('/login?role=processor');
    }
  }, [user, navigate]);

  const handleScanQR = () => {
    const demoSealId = `SEAL-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    setTransferForm({ ...transferForm, sealId: demoSealId });
    setMessage({ type: 'success', text: `QR Code Scanned: ${demoSealId}` });
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      await transferAPI.transferBatch(transferForm);
      setMessage({ type: 'success', text: `Batch ${transferForm.sealId} transferred successfully!` });
      setTransferForm({ sealId: '', pin: '', toUserId: '', notes: '' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to transfer batch' });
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
          <div className="logo">🏭 AyurChain - Processor</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: '#757575' }}>Welcome, <strong>{user?.name}</strong></span>
            <button onClick={handleLogout} className="btn btn-outline">Logout</button>
          </div>
        </div>
      </div>

      <div className="dashboard">
        <div className="container">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Processor Dashboard</h1>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type}`} style={{ marginBottom: '2rem' }}>
              {message.type === 'success' ? '✅' : '⚠️'} {message.text}
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #FF6F00 0%, #E65100 100%)' }}>
              <div className="stat-value">24</div>
              <div className="stat-label">Batches Received</div>
            </div>
            <div className="stat-card secondary">
              <div className="stat-value">18</div>
              <div className="stat-label">Batches Processed</div>
            </div>
            <div className="stat-card accent">
              <div className="stat-value">6</div>
              <div className="stat-label">Pending Processing</div>
            </div>
          </div>

          <div className="grid grid-2">
            <div className="card">
              <h2 style={{ color: '#FF6F00', marginBottom: '1.5rem' }}>📥 Receive Batch</h2>
              <p style={{ color: '#757575', marginBottom: '1.5rem' }}>
                Scan QR code and enter PIN to receive herb batch from collector
              </p>
              
              <form onSubmit={handleTransfer}>
                <div className="form-group">
                  <label className="form-label">Seal ID (Scan QR Code)</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Scan QR or enter manually"
                      value={transferForm.sealId}
                      onChange={(e) => setTransferForm({ ...transferForm, sealId: e.target.value })}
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
                  <label className="form-label">Transfer PIN</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter one-time PIN"
                    value={transferForm.pin}
                    onChange={(e) => setTransferForm({ ...transferForm, pin: e.target.value })}
                    required
                  />
                  <small style={{ color: '#757575', fontSize: '0.85rem' }}>
                    Obtain PIN from the collector who created this batch
                  </small>
                </div>

                <div className="form-group">
                  <label className="form-label">Transfer to User ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., LAB001 (Testing Lab)"
                    value={transferForm.toUserId}
                    onChange={(e) => setTransferForm({ ...transferForm, toUserId: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Processing Notes</label>
                  <textarea
                    className="form-control"
                    placeholder="Enter processing details..."
                    value={transferForm.notes}
                    onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
                    rows="3"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ width: '100%', background: '#FF6F00', fontSize: '1.1rem' }}
                >
                  {loading ? 'Processing...' : '✅ Receive & Transfer Batch'}
                </button>
              </form>
            </div>

            <div className="card">
              <h3 style={{ color: '#FF6F00', marginBottom: '1rem' }}>📋 Recent Batches</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { id: 'SEAL-2024-045', herb: 'Ashwagandha', qty: '15 kg', status: 'Processed' },
                  { id: 'SEAL-2024-044', herb: 'Tulsi', qty: '8 kg', status: 'Processing' },
                  { id: 'SEAL-2024-043', herb: 'Brahmi', qty: '12 kg', status: 'Processed' }
                ].map((batch, idx) => (
                  <div key={idx} style={{
                    padding: '16px',
                    background: '#F5F5F5',
                    borderRadius: '8px',
                    borderLeft: '4px solid #FF6F00'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <strong style={{ color: '#FF6F00' }}>{batch.id}</strong>
                      <span className={`badge ${batch.status === 'Processed' ? 'badge-success' : 'badge-warning'}`}>
                        {batch.status}
                      </span>
                    </div>
                    <div style={{ color: '#757575', fontSize: '0.9rem' }}>
                      {batch.herb} • {batch.qty}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '30px', background: '#FFF3E0', borderLeft: '4px solid #FF6F00' }}>
            <h4 style={{ color: '#FF6F00', marginBottom: '0.75rem' }}>📝 Processing Instructions</h4>
            <ol style={{ margin: 0, paddingLeft: '20px', color: '#757575', lineHeight: '1.8' }}>
              <li>Scan the seal QR code on received batch</li>
              <li>Obtain and verify the one-time PIN from collector</li>
              <li>Process the raw herbs (cleaning, drying, grinding)</li>
              <li>Transfer processed batch to Testing Lab</li>
              <li>Add processing notes for traceability</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProcessorDashboard;
