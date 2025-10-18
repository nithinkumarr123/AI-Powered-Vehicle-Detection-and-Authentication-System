import TestConnection from './components/TestConnection.js';

// In your App component, add this temporarily:
<TestConnection />

import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import DutyAllocation from './components/DutyAllocation';
import Dashboard from './components/Dashboard';
import Header from './components/Header';
import { getTodayDuty } from './services/supabase';
import './styles/App.css';

function App() {
  const [currentView, setCurrentView] = useState('login');
  const [policeData, setPoliceData] = useState(null);
  const [currentDuty, setCurrentDuty] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on app start
  useEffect(() => {
    const savedPoliceData = localStorage.getItem('policeData');
    if (savedPoliceData) {
      const data = JSON.parse(savedPoliceData);
      setPoliceData(data);
      checkExistingDuty(data.id);
    } else {
      setLoading(false);
    }
  }, []);

  const checkExistingDuty = async (policeId) => {
    try {
      const duty = await getTodayDuty(policeId);
      if (duty) {
        setCurrentDuty(duty);
        setCurrentView('dashboard');
      } else {
        setCurrentView('duty');
      }
    } catch (error) {
      console.error('Error checking duty:', error);
      setCurrentView('duty');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (data) => {
    setPoliceData(data);
    localStorage.setItem('policeData', JSON.stringify(data));
    setCurrentView('duty');
  };

  const handleDutySubmit = (duty) => {
    setCurrentDuty(duty);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setPoliceData(null);
    setCurrentDuty(null);
    setCurrentView('login');
    localStorage.removeItem('policeData');
  };

  if (loading) {
    return (
      <div className="app">
        <div className="auth-container">
          <div className="auth-card">
            <h2>Loading...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {currentView !== 'login' && currentView !== 'register' && (
        <Header 
          policeData={policeData} 
          currentDuty={currentDuty}
          onLogout={handleLogout}
        />
      )}
      
      <div className="container">
        {currentView === 'login' && (
          <Login 
            onLogin={handleLogin}
            onSwitchToRegister={() => setCurrentView('register')}
          />
        )}
        
        {currentView === 'register' && (
          <Register 
            onRegister={() => setCurrentView('login')}
            onSwitchToLogin={() => setCurrentView('login')}
          />
        )}
        
        {currentView === 'duty' && (
          <DutyAllocation 
            policeData={policeData}
            onDutySubmit={handleDutySubmit}
          />
        )}
        
        {currentView === 'dashboard' && (
          <Dashboard 
            policeData={policeData}
            currentDuty={currentDuty}
          />
        )}
      </div>
    </div>
  );
}

export default App;