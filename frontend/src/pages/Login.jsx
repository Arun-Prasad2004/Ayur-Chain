import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const Login = ({ setUser }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    userId: '',
    password: '',
    role: searchParams.get('role') || 'regulator'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const roles = [
    { value: 'regulator', label: 'Regulator', icon: '🏛️', color: '#2E7D32' },
    { value: 'collector', label: 'Collector', icon: '🌿', color: '#4CAF50' },
    { value: 'processor', label: 'Processor', icon: '🏭', color: '#FF6F00' },
    { value: 'testinglab', label: 'Testing Lab', icon: '🔬', color: '#00796B' },
    { value: 'manufacturer', label: 'Manufacturer', icon: '📦', color: '#1976D2' }
  ];

  const selectedRole = roles.find(r => r.value === formData.role) || roles[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // In production, this would call the blockchain API
      // For now, we'll simulate authentication
      
      // Demo credentials (in production, verify against blockchain)
      const validUsers = {
        regulator: ['REG001', 'REG002'],
        collector: ['COL001', 'COL002'],
        processor: ['PROC001', 'PROC002'],
        testinglab: ['LAB001', 'LAB002'],
        manufacturer: ['MFG001', 'MFG002']
      };

      if (validUsers[formData.role]?.includes(formData.userId) || formData.userId.startsWith(formData.role.substring(0, 3).toUpperCase())) {
        const user = {
          userId: formData.userId,
          role: formData.role,
          name: formData.userId,
          organization: selectedRole.label
        };
        
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Navigate to appropriate dashboard
        navigate(`/${formData.role}`);
      } else {
        setError('Invalid credentials. Please check your User ID and password.');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #2E7D32 0%, #00796B 100%)',
      padding: '20px'
    }}>
      <div className="card" style={{
        maxWidth: '450px',
        width: '100%',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', color: selectedRole.color, marginBottom: '0.5rem' }}>
            {selectedRole.icon} AyurChain
          </h1>
          <p style={{ color: '#757575', fontSize: '1.1rem' }}>
            Login to Dashboard
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Role</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {roles.map(role => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, role: role.value })}
                  style={{
                    padding: '12px',
                    border: formData.role === role.value ? `2px solid ${role.color}` : '2px solid #E0E0E0',
                    borderRadius: '8px',
                    background: formData.role === role.value ? `${role.color}15` : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    fontSize: '1rem',
                    fontWeight: formData.role === role.value ? '600' : '400',
                    color: formData.role === role.value ? role.color : '#757575'
                  }}
                >
                  {role.icon} {role.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="userId">
              User ID
            </label>
            <input
              type="text"
              id="userId"
              name="userId"
              className="form-control"
              placeholder={`Enter your ${selectedRole.label} ID (e.g., ${formData.role.substring(0, 3).toUpperCase()}001)`}
              value={formData.userId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              background: selectedRole.color,
              fontSize: '1.1rem',
              padding: '14px'
            }}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></span>
                Logging in...
              </>
            ) : (
              `Login as ${selectedRole.label}`
            )}
          </button>
        </form>

        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: '#F5F5F5',
          borderRadius: '8px',
          fontSize: '0.9rem',
          color: '#757575'
        }}>
          <strong style={{ display: 'block', marginBottom: '0.5rem', color: '#2E7D32' }}>
            Demo Credentials:
          </strong>
          <div style={{ display: 'grid', gap: '0.25rem' }}>
            <div>Regulator: REG001 / REG002</div>
            <div>Collector: COL001 / COL002</div>
            <div>Processor: PROC001 / PROC002</div>
            <div>Testing Lab: LAB001 / LAB002</div>
            <div>Manufacturer: MFG001 / MFG002</div>
          </div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', fontStyle: 'italic' }}>
            Password: Any value (demo mode)
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-outline"
            style={{ width: '100%' }}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
