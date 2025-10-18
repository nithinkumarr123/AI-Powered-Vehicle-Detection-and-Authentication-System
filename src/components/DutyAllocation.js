import React, { useState } from 'react';
import { saveDuty } from '../services/supabase.js';

const DutyAllocation = ({ policeData, onDutySubmit }) => {
  const [formData, setFormData] = useState({
    location: '',
    shift: 'Morning (6AM-2PM)'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  if (!formData.location.trim()) {
    setError('Please enter duty location');
    setLoading(false);
    return;
  }

  try {
    console.log('Submitting duty for police ID:', policeData.id);
    const success = await saveDuty(
      policeData.id,
      formData.location.trim(),
      formData.shift
    );

    if (success) {
      console.log('Duty saved successfully, updating state...');
      // Create a proper duty object with the expected structure
      const dutyData = {
        location: formData.location.trim(),
        shift: formData.shift,
        duty_date: new Date().toISOString().split('T')[0]
      };
      onDutySubmit(dutyData);
    } else {
      setError('Failed to save duty allocation - check console for details');
    }
  } catch (error) {
    console.error('Duty submission error:', error);
    setError(`Failed to save duty: ${error.message}`);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#1E3A8A' }}>
          📋 Enter Today's Duty Details
        </h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        
        <div style={{ 
          background: '#e3f2fd', 
          padding: '1rem', 
          borderRadius: '8px', 
          marginBottom: '1.5rem' 
        }}>
          <strong>Welcome, Officer {policeData.name}!</strong>
          <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
            Please enter your duty details for today.
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="location">Duty Location *</label>
            <input
              type="text"
              id="location"
              name="location"
              className="form-control"
              placeholder="Enter your allocated duty location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="shift">Shift *</label>
            <select
              id="shift"
              name="shift"
              className="form-control"
              value={formData.shift}
              onChange={handleChange}
              required
            >
              <option value="Morning (6AM-2PM)">Morning (6AM-2PM)</option>
              <option value="Evening (2PM-10PM)">Evening (2PM-10PM)</option>
              <option value="Night (10PM-6AM)">Night (10PM-6AM)</option>
            </select>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Submit Duty'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DutyAllocation;