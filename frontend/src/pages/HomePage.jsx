import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const roles = [
    {
      name: 'Regulator',
      icon: '🏛️',
      description: 'Manage system, register users, generate seals, oversee entire supply chain',
      path: '/login?role=regulator',
      color: '#2E7D32'
    },
    {
      name: 'Collector',
      icon: '🌿',
      description: 'Collect herbs from authorized zones, create batches with GPS verification',
      path: '/login?role=collector',
      color: '#4CAF50'
    },
    {
      name: 'Processor',
      icon: '🏭',
      description: 'Process raw herbs, verify PINs, transfer batches in supply chain',
      path: '/login?role=processor',
      color: '#FF6F00'
    },
    {
      name: 'Testing Lab',
      icon: '🔬',
      description: 'Test herb quality, upload reports, verify authenticity and purity',
      path: '/login?role=testinglab',
      color: '#00796B'
    },
    {
      name: 'Manufacturer',
      icon: '📦',
      description: 'Finalize products, generate lot numbers, seal for distribution',
      path: '/login?role=manufacturer',
      color: '#1976D2'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #2E7D32 0%, #00796B 100%)',
        color: 'white',
        padding: '80px 20px',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3rem', fontWeight: '700', marginBottom: '1rem' }}>
            🌿 AyurChain
          </h1>
          <p style={{ fontSize: '1.5rem', marginBottom: '2rem', opacity: 0.95 }}>
            Transparent & Secure Ayurvedic Herb Supply Chain
          </p>
          <p style={{ fontSize: '1.1rem', maxWidth: '800px', margin: '0 auto 2rem', opacity: 0.9 }}>
            Powered by Hyperledger Fabric blockchain technology for complete traceability from forest to pharmacy
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-secondary" style={{ fontSize: '1.1rem', padding: '16px 32px' }}>
              Login to Dashboard
            </Link>
            <Link to="/consumer/scan" className="btn btn-outline" style={{ fontSize: '1.1rem', padding: '16px 32px', borderColor: 'white', color: 'white' }}>
              Verify Product (Scan QR)
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '60px 20px', background: '#F5F5F5' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem', color: '#2E7D32' }}>
            Blockchain-Powered Features
          </h2>
          <div className="grid grid-4">
            {[
              { icon: '🔒', title: 'Immutable Records', desc: 'Every transaction permanently recorded on blockchain' },
              { icon: '📍', title: 'GPS Geo-Fencing', desc: 'Verify collection only from authorized zones' },
              { icon: '🔐', title: 'PIN Verification', desc: 'Secure one-time PINs for batch transfers' },
              { icon: '📊', title: 'Full Traceability', desc: 'Track herb journey from forest to consumer' },
              { icon: '✅', title: 'Quality Reports', desc: 'Lab-verified purity and authenticity certificates' },
              { icon: '📱', title: 'QR Code Access', desc: 'Consumers scan QR to see complete product history' },
              { icon: '👥', title: 'Role-Based Access', desc: 'Five distinct organizations with specific permissions' },
              { icon: '🌐', title: 'Transparent Supply Chain', desc: 'Real-time visibility for all stakeholders' }
            ].map((feature, idx) => (
              <div key={idx} className="card text-center fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{feature.icon}</div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#2E7D32' }}>
                  {feature.title}
                </h3>
                <p style={{ color: '#757575' }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section style={{ padding: '60px 20px' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem', color: '#2E7D32' }}>
            Stakeholder Portals
          </h2>
          <div className="grid grid-3">
            {roles.map((role, idx) => (
              <div key={idx} className="card fade-in" style={{ animationDelay: `${idx * 0.15}s`, borderTop: `4px solid ${role.color}` }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{role.icon}</div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: role.color }}>
                  {role.name}
                </h3>
                <p style={{ color: '#757575', marginBottom: '1.5rem' }}>{role.description}</p>
                <Link to={role.path} className="btn btn-primary" style={{ background: role.color, width: '100%' }}>
                  Login as {role.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ padding: '60px 20px', background: '#F5F5F5' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem', color: '#2E7D32' }}>
            How AyurChain Works
          </h2>
          <div className="timeline">
            {[
              { step: 'Regulator', action: 'Generates secure seal IDs and authorizes collection zones with GPS boundaries' },
              { step: 'Collector', action: 'Collects herbs from authorized zones (GPS verified), creates batch with seal ID' },
              { step: 'Processor', action: 'Receives batch using PIN verification, processes herbs, transfers to testing lab' },
              { step: 'Testing Lab', action: 'Tests herb purity and authenticity, uploads quality certificates to blockchain' },
              { step: 'Manufacturer', action: 'Finalizes product with lot number, seals for distribution' },
              { step: 'Consumer', action: 'Scans QR code on product to view complete transparent journey and quality reports' }
            ].map((item, idx) => (
              <div key={idx} className="timeline-item fade-in" style={{ animationDelay: `${idx * 0.2}s` }}>
                <div className="timeline-content">
                  <h4 style={{ color: '#2E7D32', marginBottom: '0.5rem', fontSize: '1.25rem' }}>
                    Step {idx + 1}: {item.step}
                  </h4>
                  <p style={{ color: '#757575' }}>{item.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#2E7D32', color: 'white', padding: '40px 20px', textAlign: 'center' }}>
        <div className="container">
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>🌿 AyurChain</h3>
          <p style={{ opacity: 0.9, marginBottom: '1rem' }}>
            Ensuring authenticity and transparency in Ayurvedic supply chain through blockchain technology
          </p>
          <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>
            Powered by Hyperledger Fabric | Smart India Hackathon 2024
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
