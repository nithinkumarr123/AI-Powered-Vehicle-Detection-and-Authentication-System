import React, { useState } from 'react';
import { seizeVehicle } from '../services/supabase';

const VehicleCard = ({ vehicle, policeId, onVehicleUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSeize = async () => {
    if (!window.confirm(`CONFIRM SEIZURE:\n\nVehicle: ${vehicle.number_plate}\nModel: ${vehicle.vehicle_model}\nLocation: ${vehicle.detected_location}\n\nAre you sure you want to seize this vehicle? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const success = await seizeVehicle(vehicle, policeId);
      if (success) {
        setMessage('✅ Vehicle successfully seized and removed from system!');
        setTimeout(() => {
          onVehicleUpdate();
        }, 2000);
      } else {
        setMessage('❌ Failed to seize vehicle. Please try again.');
      }
    } catch (error) {
      setMessage('❌ Error seizing vehicle. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vehicle-card" style={{ 
      borderLeft: '4px solid #dc2626',
      position: 'relative',
      padding: '1rem',
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '1rem'
    }}>
      {/* Alert Badge */}
      <div style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        background: '#dc2626',
        color: 'white',
        padding: '0.25rem 0.5rem',
        borderRadius: '4px',
        fontSize: '0.7rem',
        fontWeight: 'bold'
      }}>
        FAKE VEHICLE
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, marginRight: '1rem' }}>
          <h4 style={{ color: '#dc2626', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            🚗 <span style={{ fontFamily: 'monospace', fontSize: '1.1em' }}>{vehicle.number_plate}</span>
          </h4>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            <div>
              <strong>Model:</strong> {vehicle.vehicle_model || 'Unknown'}
            </div>
            <div>
              <strong>Color:</strong> 
              <span style={{ 
                display: 'inline-block',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: vehicle.color?.toLowerCase() || '#ccc',
                marginLeft: '0.5rem',
                verticalAlign: 'middle'
              }}></span>
              {vehicle.color || 'Unknown'}
            </div>
            <div>
              <strong>Brand:</strong> {vehicle.company || 'Unknown'}
            </div>
          </div>
          
          <div style={{ 
            background: '#fee2e2', 
            padding: '0.75rem', 
            borderRadius: '6px',
            borderLeft: '3px solid #dc2626',
            marginBottom: '1rem'
          }}>
            <strong>📍 Detection Area:</strong> 
            <p style={{ margin: '0.5rem 0 0 0', lineHeight: '1.4', fontWeight: 'bold', color: '#dc2626' }}>
              {vehicle.detected_location}
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div style={{ 
          marginTop: '1rem',
          padding: '0.75rem',
          borderRadius: '6px',
          backgroundColor: message.includes('✅') ? '#d1fae5' : '#fee2e2',
          color: message.includes('✅') ? '#065f46' : '#dc2626',
          border: `1px solid ${message.includes('✅') ? '#a7f3d0' : '#fecaca'}`,
          fontWeight: 'bold'
        }}>
          {message}
        </div>
      )}

      <div style={{ 
        marginTop: '1.5rem', 
        display: 'flex', 
        gap: '0.75rem', 
        flexWrap: 'wrap'
      }}>
        <button 
          onClick={handleSeize}
          disabled={loading}
          style={{ 
            background: '#dc2626',
            minWidth: '140px',
            fontWeight: 'bold',
            color: 'white',
            padding: '0.5rem 1rem',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? '🔄 Seizing...' : '✅ Confirm Seizure'}
        </button>
        
        <div style={{ 
          padding: '0.5rem 1rem',
          background: '#fef3c7',
          borderRadius: '6px',
          fontSize: '0.9rem',
          color: '#92400e',
          border: '1px solid #fde68a'
        }}>
          ⚠️ This action will permanently remove the vehicle from the system
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;