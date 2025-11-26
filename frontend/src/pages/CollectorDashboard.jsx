import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collectorAPI } from '../services/api';

const CollectorDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [location, setLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  
  const [batchForm, setBatchForm] = useState({
    sealId: '',
    herbType: '',
    quantity: '',
    unit: 'kg',
    collectionSite: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'collector') {
      navigate('/login?role=collector');
    }
  }, [user, navigate]);

  const getCurrentLocation = () => {
    setGettingLocation(true);
    
    if (!navigator.geolocation) {
      setMessage({ type: 'error', text: 'Geolocation is not supported by your browser' });
      setGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setLocation(loc);
        setMessage({ type: 'success', text: `Location captured: ${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}` });
        setGettingLocation(false);
      },
      (error) => {
        setMessage({ type: 'error', text: `Failed to get location: ${error.message}` });
        setGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleScanQR = () => {
    // In production, this would open QR scanner
    const demoSealId = `SEAL-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    setBatchForm({ ...batchForm, sealId: demoSealId });
    setMessage({ type: 'success', text: `QR Code Scanned: ${demoSealId}` });
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    
    if (!location) {
      setMessage({ type: 'error', text: 'Please capture GPS location first' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const batchData = {
        ...batchForm,
        quantity: parseFloat(batchForm.quantity),
        latitude: location.latitude,
        longitude: location.longitude
      };
      
      await collectorAPI.createBatch(batchData);
      setMessage({ type: 'success', text: `Batch created successfully with Seal ID: ${batchForm.sealId}` });
      
      // Reset form
      setBatchForm({
        sealId: '',
        herbType: '',
        quantity: '',
        unit: 'kg',
        collectionSite: ''
      });
      setLocation(null);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to create batch' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5F5F5' }}>
      {/* Mobile-Optimized Header */}
      <div style={{
        background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)',
        color: 'white',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>
            🌿 Collector Dashboard
          </h1>
          <button onClick={handleLogout} className="btn btn-outline" style={{ borderColor: 'white', color: 'white', padding: '8px 16px', fontSize: '0.9rem' }}>
            Logout
          </button>
        </div>
        <p style={{ margin: 0, opacity: 0.95, fontSize: '0.95rem' }}>
          Welcome, <strong>{user?.name}</strong>
        </p>
      </div>

      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
        {message.text && (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
            {message.type === 'success' ? '✅' : '⚠️'} {message.text}
          </div>
        )}

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px', marginBottom: '20px' }}>
          <div className="card" style={{ padding: '20px', textAlign: 'center', background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)', color: 'white' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700' }}>12</div>
            <div style={{ fontSize: '0.9rem', opacity: 0.95 }}>Batches Created</div>
          </div>
          <div className="card" style={{ padding: '20px', textAlign: 'center', background: 'linear-gradient(135deg, #FF6F00 0%, #E65100 100%)', color: 'white' }}>
            <div style={{ fontSize: '2rem', fontWeight: '700' }}>8</div>
            <div style={{ fontSize: '0.9rem', opacity: 0.95 }}>Pending Transfer</div>
          </div>
        </div>

        {/* GPS Location Card */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ color: '#4CAF50', marginBottom: '1rem', fontSize: '1.25rem' }}>
            📍 GPS Location
          </h3>
          {location ? (
            <div style={{ padding: '15px', background: '#E8F5E9', borderRadius: '8px', marginBottom: '1rem' }}>
              <div style={{ marginBottom: '0.5rem', color: '#2E7D32', fontWeight: '600' }}>
                ✅ Location Captured
              </div>
              <div style={{ fontSize: '0.9rem', color: '#757575' }}>
                Lat: {location.latitude.toFixed(6)}<br />
                Lng: {location.longitude.toFixed(6)}<br />
                Accuracy: ±{location.accuracy.toFixed(1)} meters
              </div>
            </div>
          ) : (
            <div className="alert alert-warning" style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
              ⚠️ GPS location required for batch creation
            </div>
          )}
          <button
            onClick={getCurrentLocation}
            className="btn btn-primary"
            disabled={gettingLocation}
            style={{ width: '100%', background: '#4CAF50' }}
          >
            {gettingLocation ? (
              <>
                <span className="spinner" style={{ width: '14px', height: '14px', borderWidth: '2px' }}></span>
                Getting Location...
              </>
            ) : (
              <>📍 {location ? 'Update' : 'Capture'} GPS Location</>
            )}
          </button>
        </div>

        {/* Create Batch Form */}
        <div className="card">
          <h3 style={{ color: '#4CAF50', marginBottom: '1rem', fontSize: '1.25rem' }}>
            🌿 Create New Batch
          </h3>
          
          <form onSubmit={handleCreateBatch}>
            {/* QR Scanner */}
            <div className="form-group">
              <label className="form-label">Seal ID (Scan QR Code)</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Scan QR or enter manually"
                  value={batchForm.sealId}
                  onChange={(e) => setBatchForm({ ...batchForm, sealId: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={handleScanQR}
                  className="btn btn-secondary"
                  style={{ minWidth: '100px', padding: '12px 16px' }}
                >
                  📱 Scan
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Herb Type</label>
              <select
                className="form-control"
                value={batchForm.herbType}
                onChange={(e) => setBatchForm({ ...batchForm, herbType: e.target.value })}
                required
              >
                <option value="">Select Herb Type</option>
                <option value="Ashwagandha">Ashwagandha</option>
                <option value="Tulsi">Tulsi</option>
                <option value="Brahmi">Brahmi</option>
                <option value="Neem">Neem</option>
                <option value="Turmeric">Turmeric</option>
                <option value="Amla">Amla</option>
                <option value="Triphala">Triphala</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-control"
                  placeholder="e.g., 10.5"
                  value={batchForm.quantity}
                  onChange={(e) => setBatchForm({ ...batchForm, quantity: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select
                  className="form-control"
                  value={batchForm.unit}
                  onChange={(e) => setBatchForm({ ...batchForm, unit: e.target.value })}
                  required
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="lbs">lbs</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Collection Site</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Himalayan Valley, Uttarakhand"
                value={batchForm.collectionSite}
                onChange={(e) => setBatchForm({ ...batchForm, collectionSite: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !location}
              style={{ width: '100%', fontSize: '1.1rem', padding: '14px', background: '#4CAF50' }}
            >
              {loading ? 'Creating Batch...' : '✅ Create Batch'}
            </button>
          </form>
        </div>

        {/* Instructions */}
        <div className="card" style={{ marginTop: '20px', background: '#E3F2FD', borderLeft: '4px solid #2196F3' }}>
          <h4 style={{ color: '#1976D2', marginBottom: '0.75rem', fontSize: '1.1rem' }}>
            📝 Instructions
          </h4>
          <ol style={{ margin: 0, paddingLeft: '20px', color: '#757575', fontSize: '0.9rem', lineHeight: '1.8' }}>
            <li>Capture your current GPS location</li>
            <li>Scan the seal QR code or enter Seal ID</li>
            <li>Select herb type and enter quantity</li>
            <li>Provide collection site details</li>
            <li>Submit to create batch on blockchain</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default CollectorDashboard;
