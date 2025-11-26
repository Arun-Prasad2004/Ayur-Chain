import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Pages
import HomePage from './pages/HomePage';
import RegulatorDashboard from './pages/RegulatorDashboard';
import CollectorDashboard from './pages/CollectorDashboard';
import ProcessorDashboard from './pages/ProcessorDashboard';
import TestingLabDashboard from './pages/TestingLabDashboard';
import ManufacturerDashboard from './pages/ManufacturerDashboard';
import ConsumerView from './pages/ConsumerView';
import Login from './pages/Login';

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading AyurChain...</p>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login setUser={handleLogin} />} />
        <Route path="/consumer/:sealId?" element={<ConsumerView />} />
        
        {/* Protected Routes */}
        <Route 
          path="/regulator" 
          element={user?.role === 'regulator' ? 
            <RegulatorDashboard user={user} /> : 
            <Navigate to="/login?role=regulator" />
          } 
        />
        <Route 
          path="/collector" 
          element={user?.role === 'collector' ? 
            <CollectorDashboard user={user} /> : 
            <Navigate to="/login?role=collector" />
          } 
        />
        <Route 
          path="/processor" 
          element={user?.role === 'processor' ? 
            <ProcessorDashboard user={user} /> : 
            <Navigate to="/login?role=processor" />
          } 
        />
        <Route 
          path="/testinglab" 
          element={user?.role === 'testinglab' ? 
            <TestingLabDashboard user={user} /> : 
            <Navigate to="/login?role=testinglab" />
          } 
        />
        <Route 
          path="/manufacturer" 
          element={user?.role === 'manufacturer' ? 
            <ManufacturerDashboard user={user} /> : 
            <Navigate to="/login?role=manufacturer" />
          } 
        />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
