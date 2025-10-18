import React from 'react';

const Header = ({ policeData, currentDuty, onLogout }) => {
  // Add null check for currentDuty
  if (!currentDuty) {
    return (
      <header style={{ 
        background: 'white', 
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        padding: '1rem 0',
        marginBottom: '2rem'
      }}>
        <div className="container">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <h1 style={{ 
                color: '#1E3A8A', 
                margin: 0,
                fontSize: '1.8rem'
              }}>
                🚓 Police Vehicle Monitoring
              </h1>
              <p style={{ 
                color: '#666', 
                margin: '0.25rem 0 0 0',
                fontSize: '0.9rem'
              }}>
                Officer: {policeData?.name || 'Unknown'} | Station: {policeData?.station || 'Unknown'}
              </p>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ 
                background: '#fff3cd', 
                padding: '0.5rem 1rem', 
                borderRadius: '6px',
                borderLeft: '3px solid #ffc107'
              }}>
                <div style={{ fontSize: '0.8rem', color: '#856404' }}>No Duty Assigned</div>
                <div style={{ fontWeight: '600', color: '#856404' }}>Please set duty location</div>
              </div>
              
              <button 
                onClick={onLogout}
                className="btn btn-danger btn-sm"
                style={{ whiteSpace: 'nowrap' }}
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header style={{ 
      background: 'white', 
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      padding: '1rem 0',
      marginBottom: '2rem'
    }}>
      <div className="container">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div>
            <h1 style={{ 
              color: '#1E3A8A', 
              margin: 0,
              fontSize: '1.8rem'
            }}>
              🚓 Police Vehicle Monitoring
            </h1>
            <p style={{ 
              color: '#666', 
              margin: '0.25rem 0 0 0',
              fontSize: '0.9rem'
            }}>
              Officer: {policeData?.name} | Station: {policeData?.station}
            </p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              background: '#f8f9fa', 
              padding: '0.5rem 1rem', 
              borderRadius: '6px',
              borderLeft: '3px solid #3498db'
            }}>
              <div style={{ fontSize: '0.8rem', color: '#666' }}>On Duty</div>
              <div style={{ fontWeight: '600' }}>{currentDuty.location}</div>
            </div>
            
            <button 
              onClick={onLogout}
              className="btn btn-danger btn-sm"
              style={{ whiteSpace: 'nowrap' }}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;