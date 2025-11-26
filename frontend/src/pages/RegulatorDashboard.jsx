import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { regulatorAPI } from '../services/api';

const RegulatorDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Form states
  const [userForm, setUserForm] = useState({
    userId: '',
    name: '',
    role: 'collector',
    organization: ''
  });
  
  const [sealForm, setSealForm] = useState({
    sealId: '',
    herbType: ''
  });
  
  const [zoneForm, setZoneForm] = useState({
    zoneName: '',
    latitude: '',
    longitude: '',
    radiusKm: ''
  });

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSeals: 0,
    activeSeals: 0,
    totalZones: 0
  });

  const [auditData, setAuditData] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'regulator') {
      navigate('/login?role=regulator');
    } else {
      loadDashboardData();
    }
  }, [user, navigate]);

  const loadDashboardData = async () => {
    try {
      // Load stats (in production, call actual APIs)
      setStats({
        totalUsers: 25,
        totalSeals: 150,
        activeSeals: 98,
        totalZones: 12
      });
      
      // Load audit data
      // const auditResponse = await regulatorAPI.getAllBatches();
      // setAuditData(auditResponse.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const handleRegisterUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      await regulatorAPI.registerUser(userForm);
      setMessage({ type: 'success', text: `User ${userForm.userId} registered successfully!` });
      setUserForm({ userId: '', name: '', role: 'collector', organization: '' });
      loadDashboardData();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to register user' });
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSeal = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      await regulatorAPI.generateSeal(sealForm);
      setMessage({ type: 'success', text: `Seal ${sealForm.sealId} generated successfully!` });
      setSealForm({ sealId: '', herbType: '' });
      loadDashboardData();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to generate seal' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddZone = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      await regulatorAPI.addRestrictedZone({
        ...zoneForm,
        latitude: parseFloat(zoneForm.latitude),
        longitude: parseFloat(zoneForm.longitude),
        radiusKm: parseFloat(zoneForm.radiusKm)
      });
      setMessage({ type: 'success', text: `Restricted zone "${zoneForm.zoneName}" added successfully!` });
      setZoneForm({ zoneName: '', latitude: '', longitude: '', radiusKm: '' });
      loadDashboardData();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.error || 'Failed to add restricted zone' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const tabs = [
    { id: 'overview', label: '📊 Overview', icon: '📊' },
    { id: 'users', label: '👥 Register Users', icon: '👥' },
    { id: 'seals', label: '🏷️ Generate Seals', icon: '🏷️' },
    { id: 'zones', label: '🚫 Restricted Zones', icon: '🚫' },
    { id: 'audit', label: '📋 Audit Trail', icon: '📋' }
  ];

  return (
    <div>
      {/* Header */}
      <div className="header">
        <div className="navbar">
          <div className="logo">
            🏛️ AyurChain - Regulator
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: '#757575' }}>Welcome, <strong>{user?.name}</strong></span>
            <button onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard">
        <div className="container">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Regulator Dashboard</h1>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type}`} style={{ marginBottom: '2rem' }}>
              {message.type === 'success' ? '✅' : '⚠️'} {message.text}
            </div>
          )}

          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            background: 'white',
            padding: '10px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
          }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '8px',
                  background: activeTab === tab.id ? '#2E7D32' : 'transparent',
                  color: activeTab === tab.id ? 'white' : '#757575',
                  cursor: 'pointer',
                  fontWeight: activeTab === tab.id ? '600' : '400',
                  transition: 'all 0.3s'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{stats.totalUsers}</div>
                  <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card secondary">
                  <div className="stat-value">{stats.totalSeals}</div>
                  <div className="stat-label">Total Seals Generated</div>
                </div>
                <div className="stat-card accent">
                  <div className="stat-value">{stats.activeSeals}</div>
                  <div className="stat-label">Active Seals in Use</div>
                </div>
                <div className="stat-card info">
                  <div className="stat-value">{stats.totalZones}</div>
                  <div className="stat-label">Restricted Zones</div>
                </div>
              </div>

              <div className="grid grid-2">
                <div className="card">
                  <h3 style={{ color: '#2E7D32', marginBottom: '1rem' }}>Quick Actions</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button onClick={() => setActiveTab('users')} className="btn btn-primary">
                      👥 Register New User
                    </button>
                    <button onClick={() => setActiveTab('seals')} className="btn btn-primary">
                      🏷️ Generate New Seal
                    </button>
                    <button onClick={() => setActiveTab('zones')} className="btn btn-primary">
                      🚫 Add Restricted Zone
                    </button>
                    <button onClick={() => setActiveTab('audit')} className="btn btn-outline">
                      📋 View Audit Trail
                    </button>
                  </div>
                </div>

                <div className="card">
                  <h3 style={{ color: '#2E7D32', marginBottom: '1rem' }}>System Health</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span>Blockchain Network</span>
                        <span className="badge badge-success">Online</span>
                      </div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span>Smart Contract</span>
                        <span className="badge badge-success">Active</span>
                      </div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span>All Organizations</span>
                        <span className="badge badge-success">Connected</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Register Users Tab */}
          {activeTab === 'users' && (
            <div className="card">
              <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem' }}>👥 Register New User</h2>
              <form onSubmit={handleRegisterUser}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">User ID</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., COL001"
                      value={userForm.userId}
                      onChange={(e) => setUserForm({ ...userForm, userId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., John Doe"
                      value={userForm.name}
                      onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role</label>
                    <select
                      className="form-control"
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      required
                    >
                      <option value="collector">Collector</option>
                      <option value="processor">Processor</option>
                      <option value="testinglab">Testing Lab</option>
                      <option value="manufacturer">Manufacturer</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Organization</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., CollectorOrg"
                      value={userForm.organization}
                      onChange={(e) => setUserForm({ ...userForm, organization: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Registering...' : 'Register User'}
                </button>
              </form>
            </div>
          )}

          {/* Generate Seals Tab */}
          {activeTab === 'seals' && (
            <div className="card">
              <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem' }}>🏷️ Generate New Seal</h2>
              <form onSubmit={handleGenerateSeal}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Seal ID</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., SEAL-2024-001"
                      value={sealForm.sealId}
                      onChange={(e) => setSealForm({ ...sealForm, sealId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Herb Type</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Ashwagandha"
                      value={sealForm.herbType}
                      onChange={(e) => setSealForm({ ...sealForm, herbType: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Seal'}
                </button>
              </form>
            </div>
          )}

          {/* Restricted Zones Tab */}
          {activeTab === 'zones' && (
            <div className="card">
              <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem' }}>🚫 Add Restricted Zone</h2>
              <p style={{ color: '#757575', marginBottom: '1.5rem' }}>
                Define protected areas where herb collection is prohibited (e.g., national parks, wildlife sanctuaries).
              </p>
              <form onSubmit={handleAddZone}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Zone Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Jim Corbett National Park"
                      value={zoneForm.zoneName}
                      onChange={(e) => setZoneForm({ ...zoneForm, zoneName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Radius (km)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="form-control"
                      placeholder="e.g., 50"
                      value={zoneForm.radiusKm}
                      onChange={(e) => setZoneForm({ ...zoneForm, radiusKm: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      placeholder="e.g., 29.5304"
                      value={zoneForm.latitude}
                      onChange={(e) => setZoneForm({ ...zoneForm, latitude: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control"
                      placeholder="e.g., 79.1305"
                      value={zoneForm.longitude}
                      onChange={(e) => setZoneForm({ ...zoneForm, longitude: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Adding...' : 'Add Restricted Zone'}
                </button>
              </form>
            </div>
          )}

          {/* Audit Trail Tab */}
          {activeTab === 'audit' && (
            <div className="card">
              <h2 style={{ color: '#2E7D32', marginBottom: '1.5rem' }}>📋 Complete Audit Trail</h2>
              <p style={{ color: '#757575', marginBottom: '1.5rem' }}>
                View all blockchain transactions across the entire supply chain.
              </p>
              <div className="alert alert-info">
                ℹ️ Audit trail functionality will display all batches, transfers, and quality reports from the blockchain.
                <br />Connect to live blockchain network to view real-time data.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegulatorDashboard;
