import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { publicAPI } from '../services/api';

const ConsumerView = () => {
  const { sealId } = useParams();
  const navigate = useNavigate();
  const [scanMode, setScanMode] = useState(!sealId);
  const [inputSealId, setInputSealId] = useState(sealId || '');
  const [journeyData, setJourneyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (sealId && sealId !== 'scan') {
      fetchJourney(sealId);
    }
  }, [sealId]);

  const fetchJourney = async (id) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await publicAPI.getConsumerView(id);
      setJourneyData(response.data);
      setScanMode(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch product information. Please check the Seal ID.');
      setJourneyData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputSealId.trim()) {
      navigate(`/consumer/${inputSealId.trim()}`);
      fetchJourney(inputSealId.trim());
    }
  };

  const handleScan = () => {
    alert('QR Scanner would open here. For demo, please enter Seal ID manually.');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Fetching product information from blockchain...</p>
      </div>
    );
  }

  if (scanMode || !journeyData) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #2E7D32 0%, #00796B 100%)',
        padding: '40px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div className="card" style={{ maxWidth: '600px', width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2.5rem', color: '#2E7D32', marginBottom: '0.5rem' }}>
              🔍 Verify Your Product
            </h1>
            <p style={{ color: '#757575', fontSize: '1.1rem' }}>
              Scan QR code or enter Seal ID to view complete product journey
            </p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
              ⚠️ {error}
            </div>
          )}

          <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
            <button
              onClick={handleScan}
              className="btn btn-primary"
              style={{ padding: '16px', fontSize: '1.1rem' }}
            >
              📱 Scan QR Code
            </button>
            
            <div style={{ textAlign: 'center', color: '#757575' }}>or</div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Enter Seal ID Manually</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., SEAL-2024-001"
                  value={inputSealId}
                  onChange={(e) => setInputSealId(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                View Product Journey
              </button>
            </form>
          </div>

          <button
            onClick={() => navigate('/')}
            className="btn btn-outline"
            style={{ width: '100%' }}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F5F5F5', padding: '20px' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #2E7D32 0%, #00796B 100%)',
        color: 'white',
        padding: '40px 20px',
        marginBottom: '30px',
        borderRadius: '12px',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)'
      }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
                ✅ Verified Authentic Product
              </h1>
              <p style={{ fontSize: '1.2rem', opacity: 0.95 }}>
                Seal ID: <strong>{journeyData.sealId}</strong>
              </p>
            </div>
            <button
              onClick={() => {
                setScanMode(true);
                setJourneyData(null);
                navigate('/consumer/scan');
              }}
              className="btn btn-outline"
              style={{ borderColor: 'white', color: 'white' }}
            >
              Scan Another Product
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Product Information */}
        <div className="card" style={{ marginBottom: '30px' }}>
          <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem', fontSize: '1.75rem' }}>
            📦 Product Information
          </h2>
          <div className="grid grid-2">
            <div>
              <p style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#757575' }}>Herb Type:</strong><br />
                <span style={{ fontSize: '1.2rem', color: '#2E7D32' }}>{journeyData.herbType}</span>
              </p>
              <p style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#757575' }}>Quantity:</strong><br />
                <span style={{ fontSize: '1.2rem' }}>{journeyData.quantity} {journeyData.unit}</span>
              </p>
            </div>
            <div>
              <p style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#757575' }}>Manufacturing Lot:</strong><br />
                <span style={{ fontSize: '1.2rem' }}>{journeyData.lotNumber || 'N/A'}</span>
              </p>
              <p style={{ marginBottom: '1rem' }}>
                <strong style={{ color: '#757575' }}>Status:</strong><br />
                <span className="badge badge-success" style={{ fontSize: '1rem', padding: '6px 16px' }}>
                  {journeyData.currentStatus}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Quality Certificate */}
        {journeyData.qualityReport && (
          <div className="card" style={{ marginBottom: '30px', borderLeft: '4px solid #4CAF50' }}>
            <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem', fontSize: '1.75rem' }}>
              ✅ Quality Certificate
            </h2>
            <div className="grid grid-2">
              <div>
                <p style={{ marginBottom: '1rem' }}>
                  <strong style={{ color: '#757575' }}>Purity Level:</strong><br />
                  <span style={{ fontSize: '1.5rem', color: '#4CAF50', fontWeight: '600' }}>
                    {journeyData.qualityReport.purityPercentage}%
                  </span>
                </p>
                <p style={{ marginBottom: '1rem' }}>
                  <strong style={{ color: '#757575' }}>Authenticity:</strong><br />
                  <span className={`badge ${journeyData.qualityReport.authenticityStatus === 'PASS' ? 'badge-success' : 'badge-error'}`}
                    style={{ fontSize: '1rem', padding: '6px 16px' }}>
                    {journeyData.qualityReport.authenticityStatus}
                  </span>
                </p>
              </div>
              <div>
                <p style={{ marginBottom: '1rem' }}>
                  <strong style={{ color: '#757575' }}>Tested By:</strong><br />
                  {journeyData.qualityReport.testedBy}
                </p>
                <p style={{ marginBottom: '1rem' }}>
                  <strong style={{ color: '#757575' }}>Test Date:</strong><br />
                  {new Date(journeyData.qualityReport.testDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Supply Chain Journey */}
        <div className="card">
          <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem', fontSize: '1.75rem' }}>
            🛤️ Supply Chain Journey
          </h2>
          <div className="timeline">
            {journeyData.transferHistory.map((transfer, idx) => (
              <div key={idx} className="timeline-item fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div className="timeline-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <h4 style={{ color: '#2E7D32', fontSize: '1.25rem' }}>
                      {transfer.toOrganization}
                    </h4>
                    <span style={{ color: '#757575', fontSize: '0.9rem' }}>
                      {new Date(transfer.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ color: '#757575', marginBottom: '0.5rem' }}>
                    <strong>Received by:</strong> {transfer.toUser}
                  </p>
                  {transfer.location && (
                    <p style={{ color: '#757575', fontSize: '0.9rem' }}>
                      📍 {transfer.location.latitude.toFixed(4)}, {transfer.location.longitude.toFixed(4)}
                    </p>
                  )}
                  {transfer.notes && (
                    <p style={{ color: '#757575', fontSize: '0.95rem', fontStyle: 'italic', marginTop: '0.5rem' }}>
                      "{transfer.notes}"
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Blockchain Verification */}
        <div className="card" style={{
          marginTop: '30px',
          background: 'linear-gradient(135deg, #2E7D32 0%, #00796B 100%)',
          color: 'white'
        }}>
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
              🔒 Verified on Blockchain
            </h3>
            <p style={{ opacity: 0.95, marginBottom: '0.5rem' }}>
              This information is permanently recorded on Hyperledger Fabric blockchain
            </p>
            <p style={{ opacity: 0.9, fontSize: '0.9rem' }}>
              Tamper-proof | Immutable | Transparent
            </p>
          </div>
        </div>

        {/* Back Button */}
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <button
            onClick={() => navigate('/')}
            className="btn btn-outline"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConsumerView;
