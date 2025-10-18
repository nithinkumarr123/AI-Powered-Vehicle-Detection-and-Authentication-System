import React, { useState, useEffect } from 'react';
import VehicleCard from './VehicleCard';
import { getActiveFakeVehicles } from '../services/supabase';

const Dashboard = ({ policeData, currentDuty }) => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    if (currentDuty && currentDuty.location) {
      fetchVehicles();
    } else {
      setError('No duty location assigned. Please set your duty first.');
      setLoading(false);
    }
  }, [currentDuty]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      setError('');

      if (!currentDuty || !currentDuty.location) {
        throw new Error('No duty location available');
      }

      const activeVehicles = await getActiveFakeVehicles(currentDuty.location);
      setVehicles(activeVehicles || []);
      setLastUpdated(new Date());

    } catch (error) {
      console.error('Error fetching vehicles:', error);
      setError('Failed to fetch vehicle alerts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleUpdate = () => {
    fetchVehicles();
  };

  const handleRefresh = () => {
    fetchVehicles();
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="dashboard-header">
        <div className="officer-info">
          <div>
            <h1 style={{ color: '#1E3A8A', marginBottom: '0.5rem' }}>
              🚓 Police Vehicle Monitoring System
            </h1>
            <div className="duty-info">
              <p><strong>👮 Officer:</strong> {policeData.name}</p>
              <p><strong>📍 Duty Location:</strong> {currentDuty.location}</p>
              <p><strong>🕐 Shift:</strong> {currentDuty.shift}</p>
              <p><strong>🏢 Station:</strong> {policeData.station}</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <button 
              onClick={handleRefresh}
              className="btn btn-primary btn-sm"
              style={{ marginBottom: '0.5rem' }}
              disabled={loading}
            >
              🔄 {loading ? 'Refreshing...' : 'Refresh Alerts'}
            </button>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <h2 style={{ color: '#1E3A8A', margin: 0 }}>
            🚨 Fake Vehicle Alerts - {currentDuty.location}
          </h2>
          <div style={{ 
            background: vehicles.length > 0 ? '#dc2626' : '#16a34a', 
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '20px',
            fontWeight: 'bold',
            fontSize: '0.9rem'
          }}>
            {vehicles.length} Active Alert{vehicles.length !== 1 ? 's' : ''}
          </div>
        </div>
        
        {loading ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem',
            background: '#f9fafb',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔄</div>
            <h3>Loading Vehicle Alerts...</h3>
            <p>Scanning for fake vehicles in {currentDuty.location}</p>
          </div>
        ) : error ? (
          <div style={{ 
            background: '#fee2e2',
            color: '#dc2626',
            padding: '2rem',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
            <h3>Error Loading Alerts</h3>
            <p>{error}</p>
            <button 
              onClick={handleRefresh}
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
            >
              Try Again
            </button>
          </div>
        ) : vehicles.length === 0 ? (
          <div style={{ 
            background: '#d1fae5',
            color: '#065f46',
            padding: '3rem',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
            <h3>All Clear in {currentDuty.location}</h3>
            <p>No fake vehicle alerts detected in your duty area.</p>
          </div>
        ) : (
          <>
            <div style={{ 
              background: '#fff3cd', 
              padding: '1rem', 
              borderRadius: '8px', 
              marginBottom: '1rem',
              border: '2px solid #ffc107'
            }}>
              <h4 style={{ color: '#856404', margin: '0 0 0.5rem 0' }}>
                ⚠️ Action Required - Fake Vehicles Detected
              </h4>
              <p style={{ color: '#856404', margin: 0, fontSize: '0.9rem' }}>
                {vehicles.length} fake vehicle{vehicles.length !== 1 ? 's' : ''} detected in {currentDuty.location}. 
                Please verify and seize these vehicles.
              </p>
            </div>
            
            <div style={{ 
              display: 'grid', 
              gap: '1.5rem',
              gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))'
            }}>
              {vehicles.map(vehicle => (
                <VehicleCard
                  key={vehicle.number_plate}
                  vehicle={vehicle}
                  policeId={policeData.id}
                  onVehicleUpdate={handleVehicleUpdate}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;